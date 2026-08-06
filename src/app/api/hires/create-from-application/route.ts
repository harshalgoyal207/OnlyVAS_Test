import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    // In a real app, only an employer or admin can mark an application as HIRED
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await req.json();

    if (!applicationId) {
      return NextResponse.json({ error: "applicationId is required" }, { status: 400 });
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const existingHire = await prisma.hire.findUnique({
      where: { applicationId }
    });

    if (existingHire) {
      return NextResponse.json({ error: "Hire already exists for this application" }, { status: 400 });
    }

    const hire = await prisma.hire.create({
      data: {
        applicationId,
        workerId: application.workerId,
        employerId: application.job.employerId,
        agencyId: application.job.agencyId,
        status: "ACTIVE" // Set to ACTIVE when hired
      }
    });

    await prisma.application.update({
      where: { id: applicationId },
      data: { status: "HIRED" }
    });

    return NextResponse.json({ success: true, hire });
  } catch (error: any) {
    console.error("POST /api/hires/create-from-application error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
