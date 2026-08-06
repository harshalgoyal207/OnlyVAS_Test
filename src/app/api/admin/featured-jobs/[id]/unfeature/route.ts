import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const featuredJob = await prisma.featuredJob.findUnique({
      where: { id: params.id }
    });

    if (!featuredJob) {
      return NextResponse.json({ error: "Featured job not found" }, { status: 404 });
    }

    await prisma.featuredJob.update({
      where: { id: params.id },
      data: { active: false }
    });

    // Write audit log
    await prisma.auditLog.create({
      data: {
        adminId: user.id,
        action: "UNFEATURE_JOB",
        targetType: "JOB",
        targetId: featuredJob.jobId,
        metadata: JSON.stringify({ featuredJobId: featuredJob.id })
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/admin/featured-jobs/[id]/unfeature error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
