import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createNotification } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const expiredVerifications = await prisma.verification.findMany({
      where: {
        status: "VERIFIED",
        expiresAt: {
          lt: new Date(),
        },
      },
      take: 100,
    });

    let expiredCount = 0;

    for (const v of expiredVerifications) {
      await prisma.verification.update({
        where: { id: v.id },
        data: { status: "EXPIRED" },
      });

      let notifyUserId = v.subjectId;
      if (v.subjectType === "AGENCY") {
        const agency = await prisma.agency.findUnique({
          where: { id: v.subjectId },
          select: { ownerId: true },
        });
        if (agency) {
          notifyUserId = agency.ownerId;
        }
      }

      await createNotification({
        userId: notifyUserId,
        type: "Verification",
        title: "Verification Expired",
        body: "Your identity verification has expired. Please submit a new verification to maintain your verified badge.",
        linkUrl: v.subjectType === "WORKER" ? "/dashboard/worker/passport" : `/dashboard/agency/${v.subjectId}`,
      });

      expiredCount++;
    }

    return NextResponse.json({ success: true, expiredCount });
  } catch (error) {
    console.error("GET /api/cron/expire-verifications error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
