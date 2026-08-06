import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Must be a worker
    if (session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Forbidden: Only workers can apply to jobs." }, { status: 403 });
    }

    const { id: jobId } = params;

    const job = await prisma.job.findUnique({
      where: { id: jobId }
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.status !== 'PUBLISHED') {
      return NextResponse.json({ error: "Job is no longer open for applications." }, { status: 400 });
    }

    // Try to create the application
    try {
      const application = await prisma.application.create({
        data: {
          jobId,
          workerId: session.user.id,
          status: 'APPLIED'
        }
      });
      return NextResponse.json(application);
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002') {
          return NextResponse.json({ error: "You have already applied to this job." }, { status: 409 });
        }
      }
      throw e;
    }

  } catch (error) {
    console.error("POST /api/jobs/[id]/apply error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
