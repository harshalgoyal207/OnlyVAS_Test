import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: applicationId } = params;

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        job: { select: { employerId: true, title: true } }
      }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // RBAC: Only the worker who applied can withdraw
    if (application.workerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You do not own this application." }, { status: 403 });
    }

    const currentStatus = application.status;
    
    // Cannot withdraw if already hired, rejected, or withdrawn
    const terminalStatuses = ['HIRED', 'REJECTED', 'WITHDRAWN'];
    if (terminalStatuses.includes(currentStatus)) {
      return NextResponse.json({ error: `Cannot withdraw application that is currently ${currentStatus}.` }, { status: 400 });
    }

    const newStatus = 'WITHDRAWN';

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
      }),
      prisma.notification.create({
        data: {
          userId: application.job.employerId, // Notify the employer
          title: `Application Withdrawn`,
          message: `A candidate has withdrawn their application for ${application.job.title}.`,
          link: `/dashboard/employer/jobs/${application.jobId}/board`
        }
      })
    ]);

    try {
      await pusherServer.trigger(`private-employer-${application.job.employerId}`, 'status-update', {
        applicationId,
        newStatus,
        jobTitle: application.job.title
      });
    } catch (err) {}

    return NextResponse.json(updatedApp);
  } catch (error) {
    console.error("POST /api/applications/[id]/withdraw error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
