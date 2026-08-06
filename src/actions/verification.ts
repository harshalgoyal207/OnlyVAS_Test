"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getVerificationStatus() {
  const session = await auth();
  if (!session) return null;

  return await db.verification.findUnique({
    where: { userId: session.user.id }
  });
}

export async function submitVerification(documentUrl: string) {
  const session = await auth();
  if (!session) return { success: false, error: "Unauthorized" };

  try {
    await db.verification.upsert({
      where: { userId: session.user.id },
      update: {
        status: "PENDING",
        documentUrl
      },
      create: {
        userId: session.user.id,
        status: "PENDING",
        documentUrl
      }
    });

    const isWorker = session.user.role === "WORKER";
    revalidatePath(isWorker ? "/dashboard/talent/verification" : "/dashboard/employer/verification");
    
    return { success: true };
  } catch (error) {
    console.error("Verification error:", error);
    return { success: false, error: "Failed to submit verification" };
  }
}
