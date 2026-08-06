import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const interviewId = params.id;
    const interview = await prisma.interview.findUnique({
      where: { id: interviewId },
      include: {
        application: { include: { job: true } }
      }
    });

    if (!interview) return NextResponse.json({ error: "Interview not found" }, { status: 404 });

    // RBAC: Only Employer or Agency can mark as completed
    const isEmployer = interview.application.job.employerId === user.id;
    let isAgencyOwner = false;
    
    if (!isEmployer && interview.application.job.agencyId) {
      const agency = await prisma.agency.findUnique({ where: { id: interview.application.job.agencyId }});
      if (agency && agency.ownerId === user.id) isAgencyOwner = true;
    }

    if (!isEmployer && !isAgencyOwner) {
      return NextResponse.json({ error: "Forbidden: Only employer can mark complete" }, { status: 403 });
    }

    await prisma.interview.update({
      where: { id: interviewId },
      data: { status: "COMPLETED" }
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("PATCH /api/interviews/[id]/complete error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
