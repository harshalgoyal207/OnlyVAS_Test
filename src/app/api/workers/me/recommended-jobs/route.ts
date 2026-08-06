import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { getOrComputeMatchScore } from "@/lib/matching";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "WORKER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const workerProfile = await prisma.workerProfile.findUnique({
      where: { userId: user.id }
    });

    if (!workerProfile) {
      return NextResponse.json({ matches: [], message: "Complete your profile to get recommendations." });
    }

    // Hard filter: Only published jobs, matching timezone roughly (or exact)
    const jobs = await prisma.job.findMany({
      where: {
        status: "PUBLISHED",
        timezone: workerProfile.timezone ? { equals: workerProfile.timezone } : undefined
      },
      take: 50
    });

    if (jobs.length === 0) {
      return NextResponse.json({ matches: [], message: "No jobs available in your timezone right now." });
    }

    const matchPromises = jobs.map(j => getOrComputeMatchScore(user.id, j.id));
    const scores = await Promise.all(matchPromises);

    const ranked = scores
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);

    if (ranked.length === 0) {
      return NextResponse.json({ matches: [], message: "No highly matching jobs found." });
    }

    // Attach job data
    const result = await Promise.all(ranked.map(async (r) => {
      const job = await prisma.job.findUnique({
        where: { id: r.jobId },
        include: { employer: { select: { fullName: true } } }
      });
      return { ...r, job };
    }));

    return NextResponse.json({ matches: result });
  } catch (error) {
    console.error("GET /api/workers/me/recommended-jobs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
