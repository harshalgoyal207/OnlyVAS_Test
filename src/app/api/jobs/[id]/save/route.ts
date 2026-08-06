import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const jobId = params.id;
    const workerId = session.user.id;

    const savedJob = await prisma.savedJob.upsert({
      where: {
        workerId_jobId: {
          workerId,
          jobId
        }
      },
      update: {},
      create: {
        workerId,
        jobId
      }
    });

    return NextResponse.json({ success: true, savedJob });
  } catch (error) {
    console.error("POST save job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const jobId = params.id;
    const workerId = session.user.id;

    await prisma.savedJob.delete({
      where: {
        workerId_jobId: {
          workerId,
          jobId
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    // If it doesn't exist, we can just return success anyway
    if ((error as any).code === 'P2025') {
       return NextResponse.json({ success: true });
    }
    console.error("DELETE save job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
