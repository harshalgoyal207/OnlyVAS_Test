import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { recalculateAgencyScore } from "@/lib/agency-reputation";
import { recalculateWorkerReputation } from "@/lib/reputation";

const resolveSchema = z.object({
  status: z.enum(["RESOLVED", "DISMISSED"]),
  resolution: z.string().min(1, "Resolution note is required")
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const disputeId = params.id;
    const existing = await prisma.dispute.findUnique({
      where: { id: disputeId }
    });

    if (!existing) {
      return NextResponse.json({ error: "Dispute not found" }, { status: 404 });
    }

    if (existing.status === "RESOLVED" || existing.status === "DISMISSED") {
      return NextResponse.json({ error: "Dispute is already resolved/dismissed" }, { status: 400 });
    }

    const body = await req.json();
    const result = resolveSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.errors }, { status: 400 });
    }

    const { status, resolution } = result.data;

    // Resolve the dispute
    const updatedDispute = await prisma.dispute.update({
      where: { id: disputeId },
      data: {
        status,
        resolution,
        resolvedById: user.id,
        resolvedAt: new Date()
      }
    });

    // Write to AuditLog
    await prisma.auditLog.create({
      data: {
        adminId: user.id,
        action: `RESOLVE_DISPUTE_${status}`,
        targetType: "DISPUTE",
        targetId: disputeId,
        metadata: JSON.stringify({ resolution })
      }
    });

    // Notifications
    const notifyUserIds = [existing.filedById, existing.againstId];
    for (const uId of notifyUserIds) {
      await prisma.notification.create({
        data: {
          userId: uId,
          type: "DISPUTE_RESOLVED",
          message: `Your dispute has been marked as ${status} by an administrator.`,
          read: false
        }
      });
    }

    // Reputation Integrations

    // Check if againstId is a Worker (trigger Part 14 worker reputation)
    const againstUser = await prisma.user.findUnique({ where: { id: existing.againstId } });
    if (againstUser && againstUser.role === "WORKER") {
      // Recalculate worker reputation. We haven't built the dispute counting in worker reputation yet,
      // but calling recalculate ensures any hooks or future logic is run.
      await recalculateWorkerReputation(existing.againstId);
    }

    // Check if filedById or againstId is an Agency Owner (trigger Part 15 agency score)
    const agencyOwnerIds = [existing.filedById, existing.againstId];
    const agencies = await prisma.agency.findMany({
      where: { ownerId: { in: agencyOwnerIds } },
      select: { id: true }
    });

    for (const agency of agencies) {
      await recalculateAgencyScore(agency.id);
    }

    return NextResponse.json(updatedDispute);

  } catch (error) {
    console.error("PATCH /api/admin/disputes/[id]/resolve error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
