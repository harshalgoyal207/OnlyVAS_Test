import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Determine the date (normalized to start of day)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const totalUsers = await prisma.user.count();
    const totalJobs = await prisma.job.count();
    const totalApplications = await prisma.application.count();
    const totalHires = await prisma.hire.count({ where: { status: "COMPLETED" } });
    const activeAgencies = await prisma.agency.count({ where: { verificationStatus: "VERIFIED" } });

    await prisma.analyticsSnapshot.upsert({
      where: { date: today },
      create: {
        date: today,
        totalUsers,
        totalJobs,
        totalApplications,
        totalHires,
        activeAgencies
      },
      update: {
        totalUsers,
        totalJobs,
        totalApplications,
        totalHires,
        activeAgencies
      }
    });

    return NextResponse.json({ success: true, date: today });
  } catch (error) {
    console.error("GET /api/cron/daily-analytics error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
