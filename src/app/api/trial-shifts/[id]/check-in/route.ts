import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user || user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const trialShift = await prisma.trialShift.findUnique({
      where: { id: params.id },
      include: { application: { include: { job: true } } }
    });

    if (!trialShift) return NextResponse.json({ error: "Trial shift not found" }, { status: 404 });
    
    if (trialShift.workerId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (trialShift.status !== "ACCEPTED") {
      return NextResponse.json({ error: "Can only check in to an ACCEPTED shift." }, { status: 400 });
    }

    // Optional: add logic to prevent checking in more than 1 hour early
    const now = new Date();
    // const scheduledStart = new Date(trialShift.scheduledStart);
    // if (now.getTime() < scheduledStart.getTime() - 60 * 60 * 1000) {
    //   return NextResponse.json({ error: "Cannot check in more than 1 hour early" }, { status: 400 });
    // }

    const updated = await prisma.trialShift.update({
      where: { id: trialShift.id },
      data: { 
        status: "CHECKED_IN",
        checkInAt: now
      }
    });

    await prisma.notification.create({
      data: {
        userId: trialShift.employerId,
        type: "TRIAL_CHECK_IN",
        message: `${user.fullName} has checked in for their trial shift (${trialShift.application.job.title}).`,
        read: false
      }
    });

    return NextResponse.json({ success: true, trialShift: updated });
  } catch (error) {
    console.error("POST /api/trial-shifts/[id]/check-in error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
