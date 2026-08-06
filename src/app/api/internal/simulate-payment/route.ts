import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { trialShiftId, amount } = await req.json();

    // In a real app, this endpoint would verify a secret token to ensure it's called
    // only from trusted internal services. For this demo, we skip it.

    // Simulate network delay for payment processing
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 90% chance of success
    const isSuccess = Math.random() < 0.9;
    const finalStatus = isSuccess ? "PAID" : "FAILED";

    const trialShift = await prisma.trialShift.update({
      where: { id: trialShiftId },
      data: { paymentStatus: finalStatus },
      include: { employer: true }
    });

    // Notify employer of payment status
    await prisma.notification.create({
      data: {
        userId: trialShift.employerId,
        type: isSuccess ? "PAYMENT_SUCCESS" : "PAYMENT_FAILED",
        message: isSuccess 
          ? `Payment of $${amount} for Trial Shift successfully processed.` 
          : `Payment of $${amount} for Trial Shift failed. Please try again or resolve manually.`,
        read: false
      }
    });

    return NextResponse.json({ success: true, status: finalStatus });
  } catch (error) {
    console.error("Internal simulate-payment error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
