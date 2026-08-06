import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const now = new Date();
    
    // Find all active featured jobs where endAt is in the past
    const expiredJobs = await prisma.featuredJob.updateMany({
      where: {
        active: true,
        endAt: { lt: now }
      },
      data: {
        active: false
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: `Deactivated ${expiredJobs.count} expired featured jobs.` 
    });
  } catch (error) {
    console.error("GET /api/cron/featured-expiry error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
