import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/rbac";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: jobId } = params;

    const job = await prisma.job.findUnique({
      where: { id: jobId },
      select: { agencyId: true, employerId: true }
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // RBAC check
    if (job.agencyId) {
      const isAuthorized = await hasPermission(session.user.id, job.agencyId, 'VIEW_PIPELINE');
      if (!isAuthorized) {
        return NextResponse.json({ error: "Forbidden: You do not have permission to view this pipeline." }, { status: 403 });
      }
    } else {
      // Legacy check for non-agency jobs
      if (job.employerId !== session.user.id) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const applications = await prisma.application.findMany({
      where: { jobId },
      include: {
        worker: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            workerProfile: {
              select: {
                careerLevel: true,
                timezone: true,
                skills: true,
              }
            }
          }
        },
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("GET /api/jobs/[id]/applications error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
