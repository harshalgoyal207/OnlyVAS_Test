import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user || user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const appId = params.id;
    const { scheduledStart, scheduledEnd, paymentAmount, notes } = await req.json();

    const application = await prisma.application.findUnique({
      where: { id: appId },
      include: { job: true }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    if (application.job.employerId !== user.id) {
      return NextResponse.json({ error: "Unauthorized. You do not own this job." }, { status: 403 });
    }

    const start = new Date(scheduledStart);
    const end = new Date(scheduledEnd);

    if (start >= end) {
      return NextResponse.json({ error: "Scheduled end must be after scheduled start" }, { status: 400 });
    }

    // Create the TrialShift
    const trialShift = await prisma.trialShift.create({
      data: {
        applicationId: appId,
        employerId: user.id,
        workerId: application.workerId,
        agencyId: application.job.agencyId,
        scheduledStart: start,
        scheduledEnd: end,
        paymentAmount: paymentAmount ? Number(paymentAmount) : null,
        paymentStatus: paymentAmount && Number(paymentAmount) > 0 ? "NOT_APPLICABLE" : "NOT_APPLICABLE", // Will be updated to PENDING on approve if > 0
        notes,
        status: "PROPOSED"
      }
    });

    // Notify the worker
    await prisma.notification.create({
      data: {
        userId: application.workerId,
        type: "TRIAL_PROPOSED",
        message: `Employer ${user.fullName} has proposed a trial shift for the role: ${application.job.title}.`,
        read: false
      }
    });

    return NextResponse.json({ success: true, trialShift }, { status: 201 });
  } catch (error) {
    console.error("POST /api/applications/[id]/trial-shifts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
