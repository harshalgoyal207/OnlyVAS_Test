import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/rbac";
import { pusherServer } from "@/lib/pusher";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

const VALID_STATUSES = ['APPLIED', 'UNDER_REVIEW', 'ASSESSMENT', 'INTERVIEW', 'TRIAL_SHIFT', 'OFFER', 'HIRED', 'REJECTED', 'WITHDRAWN'] as const;
type Status = typeof VALID_STATUSES[number];

const updateStatusSchema = z.object({
  status: z.enum(VALID_STATUSES),
});

// Define valid transitions
const VALID_TRANSITIONS: Record<Status, Status[]> = {
  APPLIED: ['UNDER_REVIEW', 'REJECTED', 'WITHDRAWN'],
  UNDER_REVIEW: ['ASSESSMENT', 'INTERVIEW', 'REJECTED', 'WITHDRAWN'],
  ASSESSMENT: ['INTERVIEW', 'REJECTED', 'WITHDRAWN'],
  INTERVIEW: ['TRIAL_SHIFT', 'OFFER', 'REJECTED', 'WITHDRAWN'],
  TRIAL_SHIFT: ['OFFER', 'REJECTED', 'WITHDRAWN'],
  OFFER: ['HIRED', 'REJECTED', 'WITHDRAWN'],
  HIRED: [], // Terminal
  REJECTED: [], // Terminal
  WITHDRAWN: [], // Terminal
};

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: applicationId } = params;
    const body = await req.json();
    const result = updateStatusSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const newStatus = result.data.status;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        job: { select: { agencyId: true, employerId: true, title: true } }
      }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // RBAC
    if (application.job.agencyId) {
      const isAuthorized = await hasPermission(session.user.id, application.job.agencyId, 'VIEW_PIPELINE'); // Or MANAGE_PIPELINE if we had it
      if (!isAuthorized) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else {
      if (application.job.employerId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const currentStatus = application.status as Status;
    
    // Validate State Machine
    if (!VALID_TRANSITIONS[currentStatus]?.includes(newStatus)) {
      return NextResponse.json({ 
        error: `Illegal state transition from ${currentStatus} to ${newStatus}. Valid next states: ${VALID_TRANSITIONS[currentStatus]?.join(', ') || 'none'}` 
      }, { status: 400 });
    }

    // Perform update and log in a transaction
    const [updatedApp] = await prisma.$transaction([
      prisma.application.update({
        where: { id: applicationId },
        data: { status: newStatus }
      }),
      prisma.applicationStatusLog.create({
        data: {
          applicationId,
          fromStatus: currentStatus,
          toStatus: newStatus,
          changedById: session.user.id
        }
      })
    ]);

    // Send centralized notification (DB + Pusher + Resend Email)
    await createNotification({
      userId: application.workerId,
      type: "Application",
      title: "Application Status Updated",
      body: `Your application for ${application.job.title} is now ${newStatus.replace(/_/g, ' ')}.`,
      linkUrl: "/dashboard/worker/applications"
    });

    // Trigger Pusher Event for pipeline UI
    try {
      await pusherServer.trigger(`private-worker-${application.workerId}`, 'status-update', {
        applicationId,
        newStatus,
        jobTitle: application.job.title
      });
    } catch (pusherErr) {
      console.error("Pusher error:", pusherErr);
    }

    return NextResponse.json(updatedApp);
  } catch (error) {
    console.error("PATCH /api/applications/[id]/status error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
