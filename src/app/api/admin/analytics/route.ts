import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const days = parseInt(searchParams.get("days") || "30", 10);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setUTCHours(0, 0, 0, 0);

    const snapshots = await prisma.analyticsSnapshot.findMany({
      where: { date: { gte: startDate } },
      orderBy: { date: 'asc' }
    });

    // We also want some breakdowns
    const topAgencies = await prisma.agency.findMany({
      include: {
        _count: {
          select: { hires: { where: { status: "COMPLETED" } } }
        }
      },
      orderBy: {
        hires: { _count: 'desc' }
      },
      take: 5
    });

    const applicationsByStatus = await prisma.application.groupBy({
      by: ['status'],
      _count: { status: true }
    });

    return NextResponse.json({
      snapshots,
      breakdowns: {
        topAgencies: topAgencies.map(a => ({ name: a.name, completedHires: a._count.hires })),
        applicationsByStatus: applicationsByStatus.map(a => ({ status: a.status, count: a._count.status }))
      }
    });
  } catch (error) {
    console.error("GET /api/admin/analytics error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
