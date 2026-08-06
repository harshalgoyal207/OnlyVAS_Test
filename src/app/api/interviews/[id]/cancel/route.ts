import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

const cancelSchema = z.object({
  reason: z.string().min(1, "Reason is required to cancel")
});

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

    // RBAC: Worker or Employer/Agency
    const isWorker = interview.application.workerId === user.id;
    const isEmployer = interview.application.job.employerId === user.id;
    let isAgencyOwner = false;
    
    if (!isWorker && !isEmployer && interview.application.job.agencyId) {
      const agency = await prisma.agency.findUnique({ where: { id: interview.application.job.agencyId }});
      if (agency && agency.ownerId === user.id) isAgencyOwner = true;
    }

    if (!isWorker && !isEmployer && !isAgencyOwner) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const result = cancelSchema.safeParse(body);
    if (!result.success) return NextResponse.json({ error: result.error.errors }, { status: 400 });

    await prisma.interview.update({
      where: { id: interviewId },
      data: {
        status: "CANCELLED",
        scheduledAt: null
      }
    });

    // Notify the other party
    const notifyId = isWorker ? 
      (interview.application.job.agencyId ? (await prisma.agency.findUnique({where:{id: interview.application.job.agencyId}}))?.ownerId : interview.application.job.employerId)
      : interview.application.workerId;
      
    if (notifyId) {
      await prisma.notification.create({
        data: {
          userId: notifyId,
          type: "INTERVIEW_CANCELLED",
          message: `The interview for ${interview.application.job.title} has been cancelled. Reason: ${result.data.reason}`,
          read: false
        }
      });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("PATCH /api/interviews/[id]/cancel error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
