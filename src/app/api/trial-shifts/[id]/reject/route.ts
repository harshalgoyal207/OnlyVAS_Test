import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user || user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const trialShift = await prisma.trialShift.findUnique({
      where: { id: params.id },
      include: { application: { include: { job: true } } }
    });

    if (!trialShift) return NextResponse.json({ error: "Trial shift not found" }, { status: 404 });
    
    if (trialShift.employerId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (trialShift.status !== "CHECKED_OUT") {
      return NextResponse.json({ error: "Can only reject a shift after it is CHECKED_OUT." }, { status: 400 });
    }

    const updated = await prisma.trialShift.update({
      where: { id: trialShift.id },
      data: { 
        status: "REJECTED",
        approvedById: user.id,
        approvedAt: new Date()
      }
    });

    // We can also reject the application
    await prisma.application.update({
      where: { id: trialShift.applicationId },
      data: { status: "REJECTED" }
    });

    await prisma.applicationStatusLog.create({
      data: {
        applicationId: trialShift.applicationId,
        fromStatus: trialShift.application.status,
        toStatus: "REJECTED",
        changedById: user.id
      }
    });

    await prisma.notification.create({
      data: {
        userId: trialShift.workerId,
        type: "TRIAL_REJECTED",
        message: `${user.fullName} has rejected your trial shift for ${trialShift.application.job.title}.`,
        read: false
      }
    });

    return NextResponse.json({ success: true, trialShift: updated });
  } catch (error) {
    console.error("PATCH /api/trial-shifts/[id]/reject error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
