import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const employerId = session.user.id;

    // First fetch the agency (assuming they have one for now)
    const agency = await prisma.agency.findFirst({
      where: { ownerId: employerId },
      include: {
        members: {
          include: { user: { select: { id: true, name: true, image: true, email: true } } }
        }
      }
    });

    const agencyId = agency?.id;

    // Fetch data in parallel
    const [
      jobs,
      recentApplicants,
      unreadMessagesCount
    ] = await Promise.all([
      prisma.job.findMany({
        where: agencyId ? { agencyId } : { employerId },
        include: {
          _count: {
            select: { applications: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      }),
      prisma.application.findMany({
        where: {
          job: agencyId ? { agencyId } : { employerId },
          status: { in: ['APPLIED', 'UNDER_REVIEW'] }
        },
        include: {
          worker: { select: { id: true, name: true, image: true } },
          job: { select: { id: true, title: true } }
        },
        orderBy: { createdAt: 'desc' },
        take: 5
      }),
      prisma.message.count({
        where: {
          conversation: { employerId },
          senderId: { not: employerId },
          read: false
        }
      })
    ]);

    // Construct the dashboard payload
    return NextResponse.json({
      jobs,
      recentApplicants,
      unreadMessagesCount,
      agency: agency || null,
      teamMembers: agency?.members || [],
      
      // Empty placeholders for not-yet-built features
      billing: null,
      reviews: []
    });

  } catch (error) {
    console.error("GET employer dashboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
