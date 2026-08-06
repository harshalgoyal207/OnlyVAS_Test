import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificationProvider } from "@/lib/verification/provider";
import { createNotification } from "@/lib/notifications";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // 1. Fetch pending verifications
    const pendingVerifications = await prisma.verification.findMany({
      where: { status: "PENDING", providerRef: { not: null } },
      take: 50, // Batch limit
    });

    const results = { verified: 0, failed: 0, pending: 0, errors: 0 };

    for (const v of pendingVerifications) {
      if (!v.providerRef) continue;

      try {
        const providerStatus = await verificationProvider.checkStatus(v.providerRef);

        if (providerStatus === "PENDING") {
          results.pending++;
          continue;
        }

        // Process VERIFIED or FAILED
        const expiresAt = providerStatus === "VERIFIED" ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) : null; // 1 year expiry

        await prisma.verification.update({
          where: { id: v.id },
          data: {
            status: providerStatus,
            resolvedAt: new Date(),
            expiresAt,
          },
        });

        if (providerStatus === "VERIFIED") {
          results.verified++;
        } else {
          results.failed++;
        }

        // Send notification to the user (if it's a worker, send directly. If agency, send to owner)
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
          title: `Verification ${providerStatus === "VERIFIED" ? "Successful" : "Failed"}`,
          body: providerStatus === "VERIFIED"
            ? `Your identity verification has been successfully approved.`
            : `Your identity verification could not be completed. Please review the requirements and submit again.`,
          linkUrl: v.subjectType === "WORKER" ? "/dashboard/worker/passport" : `/dashboard/agency/${v.subjectId}`,
        });
      } catch (err) {
        console.error(`Error processing verification ${v.id}:`, err);
        results.errors++;
      }
    }

    return NextResponse.json({ success: true, processed: pendingVerifications.length, results });
  } catch (error) {
    console.error("GET /api/cron/process-verifications error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
