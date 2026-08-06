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

    if (trialShift.status !== "CHECKED_IN") {
      return NextResponse.json({ error: "Cannot check out. You must be CHECKED_IN first." }, { status: 400 });
    }

    const now = new Date();

    const updated = await prisma.trialShift.update({
      where: { id: trialShift.id },
      data: { 
        status: "CHECKED_OUT",
        checkOutAt: now
      }
    });

    await prisma.notification.create({
      data: {
        userId: trialShift.employerId,
        type: "TRIAL_CHECK_OUT",
        message: `${user.fullName} has checked out of their trial shift (${trialShift.application.job.title}). You can now review and approve it.`,
        read: false
      }
    });

    return NextResponse.json({ success: true, trialShift: updated });
  } catch (error) {
    console.error("POST /api/trial-shifts/[id]/check-out error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
