import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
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

    if (trialShift.status === "ACCEPTED") {
      return NextResponse.json({ error: "Cannot decline a shift that was already accepted. Please contact the employer to cancel." }, { status: 400 });
    }
    
    if (trialShift.status !== "PROPOSED") {
      return NextResponse.json({ error: "Trial shift is not in a PROPOSED state." }, { status: 400 });
    }

    const updated = await prisma.trialShift.update({
      where: { id: trialShift.id },
      data: { status: "DECLINED" }
    });

    await prisma.notification.create({
      data: {
        userId: trialShift.employerId,
        type: "TRIAL_DECLINED",
        message: `${user.fullName} has declined the trial shift for ${trialShift.application.job.title}.`,
        read: false
      }
    });

    return NextResponse.json({ success: true, trialShift: updated });
  } catch (error) {
    console.error("PATCH /api/trial-shifts/[id]/decline error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
