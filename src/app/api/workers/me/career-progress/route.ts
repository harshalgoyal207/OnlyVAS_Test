import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const reputation = await prisma.workerReputation.findUnique({
      where: { workerId: user.id }
    });

    const milestones = await prisma.careerMilestone.findMany({
      where: { workerId: user.id },
      orderBy: { achievedAt: 'desc' }
    });
    
    const badgesCount = await prisma.workerBadge.count({
      where: { userId: user.id }
    });

    const completedJobs = reputation?.completedJobs || 0;
    const avgRating = reputation?.avgRating || 0;
    const level = reputation?.careerLevel || "NEW";

    // Progress to next level logic
    let nextLevel = "JUNIOR";
    let progress = 0;
    let requirements = { jobs: 1, rating: 4.0, badges: 0 };
    
    if (level === "NEW") {
      nextLevel = "JUNIOR";
      requirements = { jobs: 1, rating: 4.0, badges: 0 };
      progress = Math.min(100, Math.floor((completedJobs / 1) * 100));
    } else if (level === "JUNIOR") {
      nextLevel = "MID";
      requirements = { jobs: 5, rating: 4.5, badges: 1 };
      progress = Math.min(100, Math.floor((completedJobs / 5) * 100));
    } else if (level === "MID") {
      nextLevel = "SENIOR";
      requirements = { jobs: 15, rating: 4.8, badges: 2 };
      progress = Math.min(100, Math.floor((completedJobs / 15) * 100));
    } else if (level === "SENIOR") {
      nextLevel = "EXPERT";
      requirements = { jobs: 30, rating: 4.9, badges: 3 };
      progress = Math.min(100, Math.floor((completedJobs / 30) * 100));
    } else if (level === "EXPERT") {
      nextLevel = "MAX";
      progress = 100;
    }

    return NextResponse.json({
      currentLevel: level,
      completedJobs,
      avgRating,
      badgesCount,
      nextLevel,
      progress,
      requirements,
      milestones
    });
  } catch (error) {
    console.error("GET /api/workers/me/career-progress error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
