import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    // In our system, ADMIN role check
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userPage = parseInt(searchParams.get('userPage') || '1');
    const take = 10;
    const skip = (userPage - 1) * take;

    // Fetch data in parallel
    const [
      totalUsers,
      totalJobs,
      totalApplications,
      totalHires,
      users,
      jobs,
      featureFlags
    ] = await Promise.all([
      prisma.user.count(),
      prisma.job.count(),
      prisma.application.count(),
      prisma.application.count({ where: { status: 'HIRED' } }),
      
      prisma.user.findMany({
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, role: true, createdAt: true, status: true }
      }),
      
      prisma.job.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: { employer: { select: { name: true, email: true } } }
      }),
      
      prisma.featureFlag.findMany()
    ]);

    // Construct the dashboard payload
    return NextResponse.json({
      metrics: {
        totalUsers,
        totalJobs,
        totalApplications,
        totalHires
      },
      users,
      jobs,
      featureFlags,
      
      // Empty placeholders for not-yet-built features
      pendingVerifications: [],
      reports: [],
      subscriptions: [],
      auditLogs: [],
      reviews: []
    });

  } catch (error) {
    console.error("GET admin dashboard error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
