import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

const proposeSchema = z.object({
  method: z.enum(["VIDEO_CALL", "PHONE", "IN_PERSON"]),
  locationOrLink: z.string().optional(),
  durationMinutes: z.number().min(5).max(480),
  proposedTimes: z.array(z.string().datetime()).min(1, "Must propose at least one time slot")
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const applicationId = params.id;
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { job: true }
    });

    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    // RBAC: Only the job's employer (or agency if we were to support it) can propose slots
    // For simplicity per prompt "only the job's owning agency", we'll check employerId and agency owner.
    let canPropose = false;
    if (application.job.employerId === user.id) {
      canPropose = true;
    } else if (application.job.agencyId) {
      const agency = await prisma.agency.findUnique({ where: { id: application.job.agencyId } });
      if (agency && agency.ownerId === user.id) {
        canPropose = true;
      }
    }

    if (!canPropose) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const result = proposeSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.errors }, { status: 400 });
    }

    const { method, locationOrLink, durationMinutes, proposedTimes } = result.data;

    // Check if proposing in the past
    for (const pt of proposedTimes) {
      if (new Date(pt) < new Date()) {
        return NextResponse.json({ error: "Cannot propose a time in the past" }, { status: 400 });
      }
    }

    const interview = await prisma.interview.create({
      data: {
        applicationId,
        method,
        locationOrLink,
        durationMinutes,
        proposedById: user.id,
        status: "PROPOSED",
        slotOptions: {
          create: proposedTimes.map(pt => ({ proposedTime: new Date(pt) }))
        }
      },
      include: { slotOptions: true }
    });

    // Notify the worker
    await prisma.notification.create({
      data: {
        userId: application.workerId,
        type: "INTERVIEW_PROPOSED",
        message: `An interview has been proposed for ${application.job.title}. Please review and confirm a time slot.`,
        read: false
      }
    });

    return NextResponse.json(interview, { status: 201 });

  } catch (error) {
    console.error("POST /api/applications/[id]/interviews error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
