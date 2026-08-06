"use server";

import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { cookies } from "next/headers";
import { pushToGoogleSheet } from "@/lib/google-sheets";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
  role: z.enum(["WORKER", "EMPLOYER"]).default("WORKER")
});

export async function registerUser(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const validatedData = registerSchema.parse(data);

    const existingUser = await db.user.findUnique({
      where: { email: validatedData.email }
    });

    if (existingUser) {
      if (existingUser.emailVerified) {
        return { success: false, error: "Email is already registered", status: 409 };
      }
      // User abandoned the OTP flow previously. Delete the unverified account so they can start fresh.
      await db.user.delete({ where: { id: existingUser.id } });
      
      // Also clean up any old verification tokens for this email
      await db.verificationToken.deleteMany({
        where: { identifier: validatedData.email }
      });
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10); // Or argon2, prompt mentioned bcrypt/argon2

    // Read referral cookie
    const cookieStore = cookies();
    const referralCode = cookieStore.get("onlyvas_referral_code")?.value;
    
    let referredByStaffId = null;

    if (referralCode) {
      const staff = await db.user.findUnique({
        where: { trackingCode: referralCode }
      });
      if (staff) {
        referredByStaffId = staff.id;
      }
    }

    const newUser = await db.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        role: validatedData.role,
        referredByStaffId,
      }
    });

    // Fire & Forget Google Sheets Integration
    if (referredByStaffId && referralCode) {
      pushToGoogleSheet({
        candidateName: newUser.name || "",
        email: newUser.email || "",
        role: newUser.role,
        referralCode,
      }).catch(err => console.error("Failed to push to Google Sheet:", err));
    }

    // Generate 6-digit Verification OTP
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Store in VerificationToken
    await db.verificationToken.create({
      data: {
        userId: newUser.id,
        identifier: validatedData.email,
        token: token,
        type: "EMAIL_VERIFICATION",
        expiresAt,
      }
    });

    // Send the email (mocked if resend not fully configured, but prompt wants real email)
    const { sendVerificationEmail } = await import("@/lib/email");
    await sendVerificationEmail(validatedData.email, token);

    return { success: true, requiresVerification: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    console.error("Registration error:", error);
    return { success: false, error: "An error occurred during registration" };
  }
}

export async function verifyEmailToken(token: string) {
  try {
    const verificationToken = await db.verificationToken.findFirst({
      where: {
        token,
        type: "EMAIL_VERIFICATION",
      }
    });

    if (!verificationToken) {
      return { success: false, error: "Invalid or expired token" };
    }

    if (verificationToken.usedAt) {
      return { success: false, error: "Token has already been used" };
    }

    if (new Date() > verificationToken.expiresAt) {
      return { success: false, error: "Token has expired" };
    }

    if (!verificationToken.userId) {
      return { success: false, error: "Invalid token data" };
    }

    // Mark user as verified
    await db.user.update({
      where: { id: verificationToken.userId },
      data: { emailVerified: new Date() }
    });

    // Mark token as used
    await db.verificationToken.update({
      where: { id: verificationToken.id },
      data: { usedAt: new Date() }
    });

    return { success: true };
  } catch (error) {
    console.error("Email verification error:", error);
    return { success: false, error: "Failed to verify email" };
  }
}

const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export async function requestPasswordReset(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const validatedData = forgotPasswordSchema.parse(data);

    const user = await db.user.findUnique({
      where: { email: validatedData.email }
    });

    // Don't leak whether email exists or not
    if (!user) {
      return { success: true }; 
    }

    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour

    await db.verificationToken.create({
      data: {
        userId: user.id,
        identifier: user.email!,
        token: token,
        type: "PASSWORD_RESET",
        expiresAt,
      }
    });

    // Mock send reset email (Would use Resend in production)
    console.log(`\n========================================`);
    console.log(`🔑 PASSWORD RESET FOR ${user.email}`);
    console.log(`🔗 LINK: /reset-password?token=${token}`);
    console.log(`========================================\n`);

    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to request password reset" };
  }
}

const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8, "Password must be at least 8 characters").regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, "Password must contain at least one uppercase letter, one lowercase letter, and one number"),
});

export async function resetPassword(formData: FormData) {
  try {
    const data = Object.fromEntries(formData.entries());
    const validatedData = resetPasswordSchema.parse(data);

    const verificationToken = await db.verificationToken.findFirst({
      where: {
        token: validatedData.token,
        type: "PASSWORD_RESET",
      }
    });

    if (!verificationToken || verificationToken.usedAt || new Date() > verificationToken.expiresAt || !verificationToken.userId) {
      return { success: false, error: "Invalid or expired token" };
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Update user password
    await db.user.update({
      where: { id: verificationToken.userId },
      data: { password: hashedPassword }
    });

    // Mark token as used
    await db.verificationToken.update({
      where: { id: verificationToken.id },
      data: { usedAt: new Date() }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Failed to reset password" };
  }
}
