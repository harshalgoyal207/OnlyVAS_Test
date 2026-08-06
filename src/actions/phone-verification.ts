"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { redis } from "@/lib/redis";

const sendOtpSchema = z.object({
  phone: z.string().min(10, "Invalid phone number"),
});

export async function sendPhoneOtp(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user) return { success: false, error: "Unauthorized" };
    const userId = session.user.id;

    const data = Object.fromEntries(formData.entries());
    const validatedData = sendOtpSchema.parse(data);

    // Check if phone is already used by someone else
    const existing = await db.user.findUnique({
      where: { phone: validatedData.phone }
    });

    if (existing && existing.id !== userId) {
      return { success: false, error: "Phone number already in use" };
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store token in Redis with 5 minutes TTL
    const redisKey = `otp:${userId}`;
    await redis.set(redisKey, otp, { ex: 300 }); // 300 seconds = 5 minutes
    
    // Reset rate limiter for this session
    await redis.del(`otp_attempts:${userId}`);

    // Mock SMS provider output (since we don't have Twilio hooked up)
    console.log(`\n========================================`);
    console.log(`📱 SMS OTP GENERATED FOR ${validatedData.phone}`);
    console.log(`🔑 CODE: ${otp}`);
    console.log(`========================================\n`);

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Failed to send OTP" };
  }
}

const verifyOtpSchema = z.object({
  phone: z.string().min(10),
  code: z.string().length(6, "Code must be 6 digits"),
});

export async function verifyPhoneOtp(formData: FormData) {
  try {
    const session = await auth();
    if (!session?.user) return { success: false, error: "Unauthorized" };
    const userId = session.user.id;

    const data = Object.fromEntries(formData.entries());
    const validatedData = verifyOtpSchema.parse(data);

    // Rate Limiting Check
    const attemptsKey = `otp_attempts:${userId}`;
    const currentAttempts = (await redis.get<number>(attemptsKey)) || 0;
    
    if (currentAttempts >= 3) {
      return { success: false, error: "Too many failed attempts. Please request a new code." };
    }

    const redisKey = `otp:${userId}`;
    const storedCode = await redis.get<string>(redisKey);

    if (!storedCode) {
      return { success: false, error: "OTP expired. Please request a new one." };
    }

    if (storedCode.toString() !== validatedData.code) {
      // Increment attempts
      await redis.incr(attemptsKey);
      await redis.expire(attemptsKey, 300); // Keep rate limit block for 5 minutes
      
      const remaining = 3 - (currentAttempts + 1);
      if (remaining === 0) {
        // Clear the OTP to force a new request
        await redis.del(redisKey);
        return { success: false, error: "Too many failed attempts. OTP has been invalidated." };
      }
      return { success: false, error: `Invalid code. ${remaining} attempts left.` };
    }

    // Mark user phone as verified
    await db.user.update({
      where: { id: userId },
      data: {
        phone: validatedData.phone,
        phoneVerified: new Date(),
      }
    });

    // Clean up redis
    await redis.del(redisKey);
    await redis.del(attemptsKey);

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Failed to verify code" };
  }
}
