import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/lib/admin";

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const targetJobId = params.id;

    // Get the job before updating to log its previous state
    const job = await prisma.job.findUnique({
      where: { id: targetJobId }
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Soft delete by setting status to REMOVED
    const updatedJob = await prisma.job.update({
      where: { id: targetJobId },
      data: { status: "REMOVED" }
    });

    await logAdminAction(
      session.user.id,
      "DELETE_JOB",
      "JOB",
      targetJobId,
      { previousStatus: job.status, newStatus: "REMOVED", title: job.title }
    );

    return NextResponse.json({ success: true, job: { id: updatedJob.id, status: updatedJob.status } });
  } catch (error) {
    console.error("Delete job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
