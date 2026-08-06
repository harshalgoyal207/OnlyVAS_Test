import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

const rescheduleSchema = z.object({
  proposedTimes: z.array(z.string().datetime()).min(1, "Must propose at least one time slot")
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
    
    // Quick check for agency owner
    let isAgencyOwner = false;
    if (!isWorker && !isEmployer && interview.application.job.agencyId) {
      const agency = await prisma.agency.findUnique({ where: { id: interview.application.job.agencyId }});
      if (agency && agency.ownerId === user.id) isAgencyOwner = true;
    }

    if (!isWorker && !isEmployer && !isAgencyOwner) {
      return NextResponse.json({ error: "Forbidden: Not a participant" }, { status: 403 });
    }

    const body = await req.json();
    const result = rescheduleSchema.safeParse(body);
    if (!result.success) return NextResponse.json({ error: result.error.errors }, { status: 400 });

    const { proposedTimes } = result.data;
    
    for (const pt of proposedTimes) {
      if (new Date(pt) < new Date()) {
        return NextResponse.json({ error: "Cannot propose a time in the past" }, { status: 400 });
      }
    }

    await prisma.$transaction([
      // Delete old slots
      prisma.interviewSlotOption.deleteMany({
        where: { interviewId }
      }),
      // Create new slots
      prisma.interview.update({
        where: { id: interviewId },
        data: {
          status: "RESCHEDULED",
          scheduledAt: null,
          remindersSent: 0,
          proposedById: user.id, // person proposing reschedule
          slotOptions: {
            create: proposedTimes.map(pt => ({ proposedTime: new Date(pt) }))
          }
        }
      })
    ]);

    // Notify the other party
    const notifyId = isWorker ? 
      (interview.application.job.agencyId ? (await prisma.agency.findUnique({where:{id: interview.application.job.agencyId}}))?.ownerId : interview.application.job.employerId)
      : interview.application.workerId;
      
    if (notifyId) {
      await prisma.notification.create({
        data: {
          userId: notifyId,
          type: "INTERVIEW_RESCHEDULED",
          message: `The interview for ${interview.application.job.title} has been requested to be rescheduled. Please review new proposed times.`,
          read: false
        }
      });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("PATCH /api/interviews/[id]/reschedule error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
