import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { hasPermission } from "@/lib/rbac";

const inviteSchema = z.object({
  agencyId: z.string().min(1, "Agency ID is required"),
  workerId: z.string().min(1, "Worker ID is required"),
  jobId: z.string().optional().nullable(),
  message: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = inviteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const { agencyId, workerId, jobId, message } = result.data;

    // RBAC: Check if user has INVITE_WORKER permission for this agency
    const isAuthorized = await hasPermission(session.user.id, agencyId, 'INVITE_WORKER');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to invite workers for this agency." }, { status: 403 });
    }

    // Check if invitation already exists
    const existing = await prisma.invitation.findFirst({
      where: {
        agencyId,
        workerId,
        jobId: jobId || null,
      }
    });

    if (existing) {
      return NextResponse.json({ error: "Worker already invited for this job/agency." }, { status: 409 });
    }

    const invitation = await prisma.invitation.create({
      data: {
        agencyId,
        workerId,
        jobId: jobId || null,
        message,
        status: "SENT"
      }
    });

    // In a real system, we'd trigger an email/notification here
    await prisma.notification.create({
      data: {
        userId: workerId,
        title: "New Job Invitation",
        message: `You've been invited to apply for a job!`,
        link: `/jobs/${jobId || ''}`
      }
    });

    return NextResponse.json(invitation);
  } catch (error) {
    console.error("POST /api/invitations error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
