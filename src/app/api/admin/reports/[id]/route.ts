import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/lib/admin";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const reportId = params.id;
    const body = await req.json();
    const { status } = body; // OPEN, REVIEWING, RESOLVED, DISMISSED

    if (!['OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED'].includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const report = await prisma.report.findUnique({
      where: { id: reportId }
    });

    if (!report) {
      return NextResponse.json({ error: "Report not found" }, { status: 404 });
    }
    
    // Prevent double resolving
    if (report.status === status) {
      return NextResponse.json({ success: true, message: "Report is already in this status", report });
    }

    const isTerminal = status === 'RESOLVED' || status === 'DISMISSED';

    const updatedReport = await prisma.report.update({
      where: { id: reportId },
      data: { 
        status,
        ...(isTerminal ? { resolvedAt: new Date(), resolvedBy: session.user.id } : {})
      }
    });

    await logAdminAction(
      session.user.id,
      "UPDATE_REPORT",
      "REPORT",
      reportId,
      { previousStatus: report.status, newStatus: status, reportedType: report.reportedType, reportedId: report.reportedId }
    );

    return NextResponse.json({ success: true, report: updatedReport });
  } catch (error) {
    console.error("Update report error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
