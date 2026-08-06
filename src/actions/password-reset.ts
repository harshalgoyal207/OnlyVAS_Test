"use server";

import { db } from "@/lib/db";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { sendPasswordResetEmail } from "@/lib/email";
import crypto from "crypto";

const requestResetSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function requestPasswordReset(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const validatedData = requestResetSchema.parse(data);

    const user = await db.user.findUnique({
      where: { email: validatedData.email }
    });

    if (!user) {
      // Return success even if user not found to prevent email enumeration
      return { success: true };
    }

    // Generate a secure token
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Clean up old tokens for this email
    await db.verificationToken.deleteMany({
      where: { identifier: validatedData.email }
    });

    // Store the new token
    await db.verificationToken.create({
      data: {
        identifier: validatedData.email,
        token,
        expires,
      }
    });

    await sendPasswordResetEmail(validatedData.email, token);

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "An error occurred" };
  }
}

const resetPasswordSchema = z.object({
  email: z.string().email(),
  token: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function resetPassword(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const validatedData = resetPasswordSchema.parse(data);

    // Verify token
    const verificationToken = await db.verificationToken.findFirst({
      where: {
        identifier: validatedData.email,
        token: validatedData.token,
        expires: { gt: new Date() } // Ensure it's not expired
      }
    });

    if (!verificationToken) {
      return { success: false, error: "Invalid or expired reset token" };
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Update user password
    await db.user.update({
      where: { email: validatedData.email },
      data: { password: hashedPassword }
    });

    // Clean up the token
    await db.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: validatedData.email,
          token: validatedData.token
        }
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Failed to reset password" };
  }
}
