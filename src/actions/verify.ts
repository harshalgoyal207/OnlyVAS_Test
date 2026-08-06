"use server";

import { db } from "@/lib/db";

export async function verifyEmailOtp(email: string, otp: string) {
  try {
    const record = await db.verificationToken.findFirst({
      where: {
        identifier: email,
        token: otp,
      }
    });

    if (!record) {
      return { success: false, error: "Invalid verification code" };
    }

    if (record.expires < new Date()) {
      return { success: false, error: "Verification code has expired" };
    }

    // Mark user as verified
    await db.user.update({
      where: { email },
      data: { emailVerified: new Date() }
    });

    // Delete the token
    await db.verificationToken.delete({
      where: {
        identifier_token: {
          identifier: email,
          token: otp
        }
      }
    });

    return { success: true };
  } catch (error) {
    console.error("Verification error:", error);
    return { success: false, error: "An error occurred during verification" };
  }
}
