import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { paymentProvider } from "@/lib/providers/payment-provider";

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
      return NextResponse.json({ error: "Can only approve a shift after it is CHECKED_OUT." }, { status: 400 });
    }

    let nextPaymentStatus = trialShift.paymentStatus;
    
    // Simulate payment trigger if amount > 0
    if (trialShift.paymentAmount && trialShift.paymentAmount > 0) {
      const charge = await paymentProvider.charge(trialShift.id, trialShift.paymentAmount);
      nextPaymentStatus = charge.status;
    }

    const updated = await prisma.trialShift.update({
      where: { id: trialShift.id },
      data: { 
        status: "APPROVED",
        approvedById: user.id,
        approvedAt: new Date(),
        paymentStatus: nextPaymentStatus
      }
    });

    // Also transition application to OFFER stage as stated in the prompt
    await prisma.application.update({
      where: { id: trialShift.applicationId },
      data: { status: "OFFER" }
    });

    await prisma.applicationStatusLog.create({
      data: {
        applicationId: trialShift.applicationId,
        fromStatus: trialShift.application.status,
        toStatus: "OFFER",
        changedById: user.id
      }
    });

    await prisma.notification.create({
      data: {
        userId: trialShift.workerId,
        type: "TRIAL_APPROVED",
        message: `${user.fullName} has approved your trial shift for ${trialShift.application.job.title}. You've been moved to the Offer stage!`,
        read: false
      }
    });

    return NextResponse.json({ success: true, trialShift: updated });
  } catch (error) {
    console.error("PATCH /api/trial-shifts/[id]/approve error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
