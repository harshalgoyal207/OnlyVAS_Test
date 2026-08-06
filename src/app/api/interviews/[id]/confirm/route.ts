import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

const confirmSchema = z.object({
  slotOptionId: z.string()
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const interviewId = params.id;
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        application: true,
        slotOptions: true
      }
    });

    if (!interview) return NextResponse.json({ error: "Interview not found" }, { status: 404 });

    // RBAC: Worker must be the applicant
    if (interview.application.workerId !== user.id) {
      return NextResponse.json({ error: "Forbidden: You are not the applicant" }, { status: 403 });
    }

    if (interview.status === "CANCELLED" || interview.status === "RESCHEDULED") {
      return NextResponse.json({ error: "Cannot confirm a cancelled or rescheduled interview" }, { status: 400 });
    }

    const body = await req.json();
    const result = confirmSchema.safeParse(body);
    if (!result.success) return NextResponse.json({ error: result.error.errors }, { status: 400 });

    const { slotOptionId } = result.data;
    const selectedSlot = interview.slotOptions.find(s => s.id === slotOptionId);
    if (!selectedSlot) {
      return NextResponse.json({ error: "Invalid slot option ID" }, { status: 400 });
    }

    // Check for double booking warning (WARN-ONLY policy)
    // We check if this worker has any other CONFIRMED interviews that overlap.
    const overlapStart = new Date(selectedSlot.proposedTime);
    const overlapEnd = new Date(selectedSlot.proposedTime.getTime() + interview.durationMinutes * 60000);

    const conflictingInterviews = await prisma.interview.findMany({
      where: {
        application: { workerId: user.id },
        status: "CONFIRMED",
        id: { not: interviewId },
        scheduledAt: { not: null }
      }
    });

    let hasConflict = false;
    for (const ci of conflictingInterviews) {
      const ciStart = new Date(ci.scheduledAt!);
      const ciEnd = new Date(ci.scheduledAt!.getTime() + ci.durationMinutes * 60000);
      if (overlapStart < ciEnd && overlapEnd > ciStart) {
        hasConflict = true;
        break;
      }
    }

    // Use a transaction to set all slots isSelected=false then set one to true
    await prisma.$transaction([
      prisma.interviewSlotOption.updateMany({
        where: { interviewId },
        data: { isSelected: false }
      }),
      prisma.interviewSlotOption.update({
        where: { id: slotOptionId },
        data: { isSelected: true }
      }),
      prisma.interview.update({
        where: { id: interviewId },
        data: {
          status: "CONFIRMED",
          scheduledAt: selectedSlot.proposedTime
        }
      })
    ]);

    // Notify proposer
    await prisma.notification.create({
      data: {
        userId: interview.proposedById,
        type: "INTERVIEW_CONFIRMED",
        message: `Your interview proposal has been confirmed by the applicant for ${selectedSlot.proposedTime.toLocaleString()}.`,
        read: false
      }
    });

    return NextResponse.json({
      success: true,
      hasConflict,
      message: hasConflict ? "Confirmed, but be aware you have another overlapping interview." : "Confirmed successfully."
    });

  } catch (error) {
    console.error("PATCH /api/interviews/[id]/confirm error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
