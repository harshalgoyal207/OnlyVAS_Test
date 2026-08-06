import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/rbac";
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
        job: { select: { agencyId: true, employerId: true, title: true } }
      }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // RBAC: Only Employer/Agency can reject
    if (application.job.agencyId) {
      const isAuthorized = await hasPermission(session.user.id, application.job.agencyId, 'VIEW_PIPELINE');
      if (!isAuthorized) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    } else {
      if (application.job.employerId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const currentStatus = application.status;
    const terminalStatuses = ['HIRED', 'REJECTED', 'WITHDRAWN'];
    
    if (terminalStatuses.includes(currentStatus)) {
      return NextResponse.json({ error: `Cannot reject application in ${currentStatus} state.` }, { status: 400 });
    }

    const newStatus = 'REJECTED';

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
          userId: application.workerId,
          title: `Application Update`,
          message: `Your application for ${application.job.title} was not moved forward.`,
          link: `/dashboard/worker/applications`
        }
      })
    ]);

    try {
      await pusherServer.trigger(`private-worker-${application.workerId}`, 'status-update', {
        applicationId,
        newStatus,
        jobTitle: application.job.title
      });
    } catch (err) {}

    return NextResponse.json(updatedApp);
  } catch (error) {
    console.error("POST /api/applications/[id]/reject error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
