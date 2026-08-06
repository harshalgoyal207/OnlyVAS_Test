import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { calculateBadge } from "@/lib/assessments";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const submitSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string(),
      answerText: z.string()
    })
  )
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const attemptId = params.id;
    const body = await req.json();
    const result = submitSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const attempt = await prisma.assessmentAttempt.findUnique({
      where: { id: attemptId },
      include: { assessment: { include: { questions: true } } }
    });

    if (!attempt || attempt.workerId !== session.user.id) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({ error: "Attempt is already submitted" }, { status: 400 });
    }

    const { questions } = attempt.assessment;
    let needsManualReview = false;
    let totalCorrect = 0;

    // Process answers
    const answersData = result.data.answers.map(ans => {
      const q = questions.find(q => q.id === ans.questionId);
      if (!q) throw new Error(`Question ${ans.questionId} not part of this assessment`);

      let isCorrect = null;
      if (q.type === "MULTIPLE_CHOICE") {
        isCorrect = q.correctAnswer === ans.answerText;
        if (isCorrect) totalCorrect++;
      } else if (q.type === "SHORT_ANSWER") {
        needsManualReview = true;
      }

      return {
        attemptId,
        questionId: q.id,
        answerText: ans.answerText,
        isCorrect
      };
    });

    // Create answers in a transaction
    await prisma.$transaction(async (tx) => {
      for (const ans of answersData) {
        await tx.attemptAnswer.create({ data: ans });
      }

      let newStatus = "UNDER_REVIEW";
      let finalScore = null;
      let badge = null;

      if (!needsManualReview) {
        newStatus = "GRADED";
        finalScore = Math.round((totalCorrect / questions.length) * 100);
        badge = calculateBadge(finalScore);
      }

      await tx.assessmentAttempt.update({
        where: { id: attemptId },
        data: {
          status: newStatus,
          submittedAt: new Date(),
          score: finalScore,
          badgeAwarded: badge
        }
      });

      if (newStatus === "GRADED") {
        // Upsert WorkerBadge if a badge was earned
        if (badge) {
          await tx.workerBadge.upsert({
            where: { userId_topic: { userId: session.user.id, topic: attempt.assessment.category } },
            create: { userId: session.user.id, topic: attempt.assessment.category, score: finalScore as number, badge },
            update: { score: finalScore as number, badge, createdAt: new Date() } // Refresh date
          });
        }
      }
    });

    if (!needsManualReview) {
      await createNotification({
        userId: session.user.id,
        type: "Assessment",
        title: "Assessment Graded",
        body: `Your assessment for ${attempt.assessment.title} was auto-graded.`,
        linkUrl: "/dashboard/worker/passport"
      });
    }

    return NextResponse.json({ success: true, status: needsManualReview ? "UNDER_REVIEW" : "GRADED" });
  } catch (error: any) {
    console.error("POST /api/attempts/[id]/submit error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
