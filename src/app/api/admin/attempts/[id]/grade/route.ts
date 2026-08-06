import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { calculateBadge } from "@/lib/assessments";
import { createNotification } from "@/lib/notifications";
import { logAdminAction } from "@/lib/admin";
import { z } from "zod";

const gradeSchema = z.object({
  grades: z.array(
    z.object({
      answerId: z.string(),
      isCorrect: z.boolean()
    })
  )
});

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const resolvedParams = await params;
    const attemptId = resolvedParams.id;
    const body = await req.json();
    const result = gradeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const attempt = await prisma.assessmentAttempt.findUnique({
      where: { id: attemptId },
      include: { 
        answers: true,
        assessment: { select: { category: true, title: true } }
      }
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status === "GRADED") {
      return NextResponse.json({ error: "Attempt has already been graded" }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      // 1. Update answers with manual grades
      for (const grade of result.data.grades) {
        await tx.attemptAnswer.update({
          where: { id: grade.answerId, attemptId },
          data: { isCorrect: grade.isCorrect }
        });
      }

      // 2. Fetch all answers to calculate final score
      const allAnswers = await tx.attemptAnswer.findMany({
        where: { attemptId }
      });

      const totalCorrect = allAnswers.filter(a => a.isCorrect === true).length;
      const totalQuestions = allAnswers.length;
      
      const finalScore = Math.round((totalCorrect / totalQuestions) * 100);
      const badge = calculateBadge(finalScore);

      // 3. Update attempt
      await tx.assessmentAttempt.update({
        where: { id: attemptId },
        data: {
          status: "GRADED",
          score: finalScore,
          badgeAwarded: badge,
          gradedBy: session.user.id,
          gradedAt: new Date()
        }
      });

      // 4. Upsert WorkerBadge if badge awarded
      if (badge) {
        await tx.workerBadge.upsert({
          where: { userId_topic: { userId: attempt.workerId, topic: attempt.assessment.category } },
          create: { userId: attempt.workerId, topic: attempt.assessment.category, score: finalScore, badge },
          update: { score: finalScore, badge, createdAt: new Date() } // Refresh date
        });
      }

      // 5. Log admin action
      await logAdminAction(
        session.user.id,
        "GRADE_ASSESSMENT",
        "ASSESSMENT_ATTEMPT",
        attemptId,
        { score: finalScore, badgeAwarded: badge }
      );
    });

    // 6. Notify the user
    await createNotification({
      userId: attempt.workerId,
      type: "Assessment",
      title: "Assessment Graded",
      body: `Your assessment for ${attempt.assessment.title} has been graded by our team.`,
      linkUrl: "/dashboard/worker/passport"
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("PATCH /api/admin/attempts/[id]/grade error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
