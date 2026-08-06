"use server";

import { db } from "@/lib/db";
import { z } from "zod";

const applySchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
});

export async function submitApplication(name: string, email: string) {
  try {
    const validatedData = applySchema.parse({ name, email });
    
    // Check if email already exists
    const existing = await db.earlyAccessWorker.findUnique({
      where: { email: validatedData.email }
    });
    
    if (existing) {
      return { success: false, error: "This email is already registered." };
    }

    await db.earlyAccessWorker.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        consentGiven: true
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    console.error("Failed to submit application:", error);
    return { success: false, error: "Server error. Please try again later." };
  }
}
