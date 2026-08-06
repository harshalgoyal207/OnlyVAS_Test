"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function submitReview(jobId: string, revieweeId: string, rating: number, comment: string) {
  const session = await auth();
  if (!session) return { success: false, error: "Unauthorized" };

  try {
    // Check if review already exists
    const existing = await db.review.findUnique({
      where: {
        reviewerId_jobId: {
          reviewerId: session.user.id,
          jobId
        }
      }
    });

    if (existing) {
      return { success: false, error: "You have already reviewed this user for this job." };
    }

    // Ensure the application status is HIRED
    const application = await db.application.findFirst({
      where: {
        jobId,
        workerId: session.user.role === "EMPLOYER" ? revieweeId : session.user.id,
        status: "HIRED"
      }
    });

    if (!application) {
      return { success: false, error: "Reviews can only be left for HIRED candidates." };
    }

    await db.review.create({
      data: {
        reviewerId: session.user.id,
        revieweeId,
        jobId,
        rating,
        comment
      }
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Review error:", error);
    return { success: false, error: "Failed to submit review" };
  }
}
