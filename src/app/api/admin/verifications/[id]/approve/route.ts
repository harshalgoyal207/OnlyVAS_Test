import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/lib/admin";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const verificationId = params.id;

    const verification = await prisma.verification.findUnique({
      where: { id: verificationId }
    });

    if (!verification) {
      return NextResponse.json({ error: "Verification not found" }, { status: 404 });
    }

    const updatedVerification = await prisma.verification.update({
      where: { id: verificationId },
      data: { 
        status: "VERIFIED",
        resolvedAt: new Date(),
        expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) // 1 year
      }
    });

    await logAdminAction(
      session.user.id,
      "APPROVE_VERIFICATION",
      "VERIFICATION",
      verificationId,
      { previousStatus: verification.status, newStatus: "VERIFIED", subjectId: verification.subjectId, subjectType: verification.subjectType }
    );

    return NextResponse.json({ success: true, verification: updatedVerification });
  } catch (error) {
    console.error("Approve verification error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
