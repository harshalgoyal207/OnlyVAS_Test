import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const RETAKE_COOLDOWN_DAYS = 30;

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Forbidden: Only workers can take assessments" }, { status: 403 });
    }

    const workerId = session.user.id;
    const assessmentId = params.id;

    const assessment = await prisma.assessment.findUnique({
      where: { id: assessmentId, isActive: true },
    });

    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found or inactive" }, { status: 404 });
    }

    // Check existing attempts
    const existingAttempts = await prisma.assessmentAttempt.findMany({
      where: { workerId, assessmentId },
      orderBy: { startedAt: "desc" }
    });

    // 1. Concurrency Policy: If InProgress or UnderReview, return existing to resume
    const activeAttempt = existingAttempts.find(
      a => a.status === "IN_PROGRESS" || a.status === "UNDER_REVIEW"
    );

    if (activeAttempt) {
      // If it's UNDER_REVIEW they can't actually resume taking it, but returning it prevents creating a new one
      return NextResponse.json({ 
        message: "Active attempt found", 
        attempt: activeAttempt,
        resume: activeAttempt.status === "IN_PROGRESS"
      });
    }

    // 2. Retake Policy: 30 days cooldown from last GRADED attempt
    const lastGraded = existingAttempts.find(a => a.status === "GRADED");
    if (lastGraded) {
      const daysSinceGraded = (Date.now() - new Date(lastGraded.startedAt).getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceGraded < RETAKE_COOLDOWN_DAYS) {
        return NextResponse.json({ 
          error: `Retake cooldown active. You can retake this assessment in ${Math.ceil(RETAKE_COOLDOWN_DAYS - daysSinceGraded)} days.` 
        }, { status: 403 });
      }
    }

    // Create new attempt
    const attempt = await prisma.assessmentAttempt.create({
      data: {
        workerId,
        assessmentId,
        status: "IN_PROGRESS",
      }
    });

    return NextResponse.json({ success: true, attempt, resume: false });
  } catch (error) {
    console.error("POST /api/assessments/[id]/start error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
