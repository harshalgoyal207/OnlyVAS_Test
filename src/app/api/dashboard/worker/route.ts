import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const workerId = session.user.id;

    // Fetch data in parallel
    const [
      applications,
      savedJobs,
      unreadMessagesCount,
      workerProfile,
      interviews,
      reviews
    ] = await Promise.all([
      prisma.application.findMany({
        where: { workerId },
        include: {
          job: {
            select: { id: true, title: true, employer: { select: { name: true, image: true } } }
          }
        },
        orderBy: { updatedAt: 'desc' },
        take: 10
      }),
      prisma.savedJob.findMany({
        where: { workerId },
        include: {
          job: {
            select: { id: true, title: true, role: true, salary: true, status: true, employer: { select: { name: true, image: true } } }
          }
        },
        orderBy: { savedAt: 'desc' },
        take: 10
      }),
      prisma.message.count({
        where: {
          conversation: { workerId },
          senderId: { not: workerId },
          read: false
        }
      }).catch(() => 0),
      prisma.workerProfile.findUnique({
        where: { userId: workerId }
      }).catch(() => null),
      prisma.interview.findMany({
        where: {
          application: { workerId },
          status: { in: ['PROPOSED', 'CONFIRMED'] },
          scheduledAt: { gte: new Date() }
        },
        include: { application: { include: { job: { select: { title: true } } } } },
        orderBy: { scheduledAt: 'asc' },
        take: 5
      }).catch(() => []),
      prisma.review.findMany({
        where: { revieweeId: workerId },
        orderBy: { createdAt: 'desc' },
        take: 3
      }).catch(() => [])
    ]);

    // Construct the dashboard payload
    return NextResponse.json({
      applications,
      savedJobs: savedJobs.map(sj => sj.job).filter(Boolean),
      unreadMessagesCount,
      profile: workerProfile,
      interviews,
      reviews,
      assessments: []
    });

  } catch (error) {
    console.error("GET worker dashboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
