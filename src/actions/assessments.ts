"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

// Get all active assessments available for the worker to take
export async function getAssessments() {
  const session = await auth();
  if (!session || session.user.role !== "WORKER") {
    return [];
  }

  try {
    const assessments = await db.assessment.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { questions: true } },
        attempts: {
          where: { workerId: session.user.id },
          orderBy: { startedAt: "desc" },
          take: 1,
        },
      },
    });
    return assessments;
  } catch (error) {
    console.error("Failed to get assessments:", error);
    return [];
  }
}

// Get the worker's own attempts (their history)
export async function getMyAttempts() {
  const session = await auth();
  if (!session || session.user.role !== "WORKER") {
    return [];
  }

  try {
    const attempts = await db.assessmentAttempt.findMany({
      where: { workerId: session.user.id },
      orderBy: { startedAt: "desc" },
      include: {
        assessment: { select: { title: true, category: true } },
      },
    });
    return attempts;
  } catch (error) {
    console.error("Failed to get attempts:", error);
    return [];
  }
}

// Start an attempt on an assessment
export async function startAssessment(assessmentId: string) {
  const session = await auth();
  if (!session || session.user.role !== "WORKER") {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Check for in-progress attempt
    const existing = await db.assessmentAttempt.findFirst({
      where: {
        workerId: session.user.id,
        assessmentId,
        status: "IN_PROGRESS",
      },
    });

    if (existing) {
      return { success: true, attemptId: existing.id };
    }

    const attempt = await db.assessmentAttempt.create({
      data: {
        workerId: session.user.id,
        assessmentId,
        status: "IN_PROGRESS",
      },
    });

    return { success: true, attemptId: attempt.id };
  } catch (error) {
    console.error("Failed to start assessment:", error);
    return { success: false, error: "Failed to start assessment" };
  }
}

// Legacy: kept for backwards-compat with any old callers
export async function submitAssessment(topic: string, score: number) {
  const session = await auth();
  if (!session || session.user.role !== "WORKER") {
    throw new Error("Unauthorized");
  }

  let badge = "BRONZE";
  if (score >= 90) badge = "PLATINUM";
  else if (score >= 80) badge = "GOLD";
  else if (score >= 70) badge = "SILVER";

  try {
    // Find or create an assessment with this category as title
    let assessment = await db.assessment.findFirst({
      where: { title: topic },
    });

    if (!assessment) {
      assessment = await db.assessment.create({
        data: {
          category: topic,
          title: topic,
          description: `Assessment for ${topic}`,
          isActive: true,
        },
      });
    }

    await db.assessmentAttempt.create({
      data: {
        workerId: session.user.id,
        assessmentId: assessment.id,
        status: "GRADED",
        submittedAt: new Date(),
        score,
        badgeAwarded: badge,
        gradedAt: new Date(),
      },
    });

    revalidatePath("/dashboard/talent/assessments");
    revalidatePath("/dashboard");
    return { success: true, badge, score };
  } catch (error) {
    console.error("Assessment submit error:", error);
    return { success: false, error: "Failed to save assessment" };
  }
}
