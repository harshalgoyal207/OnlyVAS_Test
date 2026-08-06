import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { recalculateWorkerReputation } from "@/lib/reputation";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const reviewSchema = z.object({
  hireId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional()
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const body = await req.json();
    const result = reviewSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const { hireId, rating, comment } = result.data;

    const hire = await prisma.hire.findUnique({
      where: { id: hireId }
    });

    if (!hire) {
      return NextResponse.json({ error: "Hire record not found" }, { status: 404 });
    }

    // Determine direction and validate author
    let direction: "WORKER_TO_EMPLOYER" | "EMPLOYER_TO_WORKER";
    let revieweeId: string;

    if (hire.workerId === userId) {
      direction = "WORKER_TO_EMPLOYER";
      revieweeId = hire.employerId;
    } else if (hire.employerId === userId || hire.agencyId === userId) {
      direction = "EMPLOYER_TO_WORKER";
      revieweeId = hire.workerId;
    } else {
      return NextResponse.json({ error: "You are not a participant in this hire" }, { status: 403 });
    }

    // Review Eligibility Rule: Hire must be COMPLETED, or ACTIVE for at least 14 days
    const isCompleted = hire.status === "COMPLETED";
    const daysSinceStart = (Date.now() - new Date(hire.startedAt).getTime()) / (1000 * 60 * 60 * 24);
    const isActiveAndOldEnough = hire.status === "ACTIVE" && daysSinceStart >= 14;

    if (!isCompleted && !isActiveAndOldEnough) {
      return NextResponse.json({ error: "Hire must be completed or active for at least 14 days before reviewing" }, { status: 403 });
    }

    // Existing review check is handled by Prisma unique constraint, but we can check early for a better error message
    const existing = await prisma.review.findUnique({
      where: {
        hireId_direction: { hireId, direction }
      }
    });

    if (existing) {
      return NextResponse.json({ error: "You have already reviewed this hire" }, { status: 400 });
    }

    const review = await prisma.review.create({
      data: {
        hireId,
        direction,
        authorId: userId,
        revieweeId,
        rating,
        comment
      }
    });

    // Synchronously recalculate worker reputation if the review is about a worker
    if (direction === "EMPLOYER_TO_WORKER") {
      await recalculateWorkerReputation(hire.workerId);
    }

    // Send notification
    await createNotification({
      userId: revieweeId,
      type: "Review",
      title: "New Review Received",
      body: `You received a ${rating}-star review.`,
      linkUrl: `/dashboard/profile`
    });

    return NextResponse.json({ success: true, review });
  } catch (error: any) {
    console.error("POST /api/reviews error:", error);
    
    if (error.code === 'P2002') {
       return NextResponse.json({ error: "You have already reviewed this hire" }, { status: 400 });
    }

    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
