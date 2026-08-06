import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { recalculateWorkerReputation } from "@/lib/reputation";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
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

    // RBAC: Only Employer or Agency can mark as no-show
    const isEmployer = interview.application.job.employerId === user.id;
    let isAgencyOwner = false;
    
    if (!isEmployer && interview.application.job.agencyId) {
      const agency = await prisma.agency.findUnique({ where: { id: interview.application.job.agencyId }});
      if (agency && agency.ownerId === user.id) isAgencyOwner = true;
    }

    if (!isEmployer && !isAgencyOwner) {
      return NextResponse.json({ error: "Forbidden: Only employer can mark no-show" }, { status: 403 });
    }

    await prisma.interview.update({
      where: { id: interviewId },
      data: { status: "NOSHOW" }
    });

    // Notify the worker
    await prisma.notification.create({
      data: {
        userId: interview.application.workerId,
        type: "INTERVIEW_NOSHOW",
        message: `You have been marked as a No-Show for the ${interview.application.job.title} interview. This affects your reliability score.`,
        read: false
      }
    });

    // We can directly call recalculateWorkerReputation.
    // In Part 16, we updated reputation logic to count disputes for NOSHOW, but since this is a direct interview No-Show,
    // we should ideally update the reputation logic to also count interview NoShows, or just create a dispute record here to feed it.
    // Let's create a dispute so it feeds into the exact logic from Part 16 automatically.
    
    await prisma.dispute.create({
      data: {
        filedById: user.id,
        againstId: interview.application.workerId,
        category: "NOSHOW",
        description: `Worker failed to attend confirmed interview scheduled for ${interview.scheduledAt}`,
        status: "RESOLVED", // Auto-resolved since employer proved it by marking it. Or could be OPEN for mediation. Let's make it RESOLVED for immediate penalty as requested by prompt.
        resolution: "Auto-generated from employer marking No-Show on interview.",
        resolvedById: user.id
      }
    });

    await recalculateWorkerReputation(interview.application.workerId);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error("POST /api/interviews/[id]/no-show error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
