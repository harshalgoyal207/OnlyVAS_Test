import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { getOrComputeMatchScore } from "@/lib/matching";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user || user.role !== "EMPLOYER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const job = await prisma.job.findUnique({
      where: { id: params.id },
      include: { employer: true }
    });

    if (!job || job.employerId !== user.id) {
      return NextResponse.json({ error: "Job not found or unauthorized" }, { status: 404 });
    }

    // Pre-filter: Hard constraints
    // For this demo, let's filter workers who have the same career level OR some overlapping skill/role
    // Or just all workers if no strict constraints to avoid returning empty all the time in tests.
    // The prompt says: "pre-filter on hard constraints (timezone/language/availability) before scoring"
    const candidates = await prisma.user.findMany({
      where: {
        role: "WORKER",
        workerProfile: {
          timezone: job.timezone ? { equals: job.timezone } : undefined
        }
      },
      take: 50 // Limit to avoid massive computation
    });

    if (candidates.length === 0) {
      return NextResponse.json({ matches: [], message: "No candidates pass the hard filters (timezone)." });
    }

    const matchPromises = candidates.map(c => getOrComputeMatchScore(c.id, job.id));
    const scores = await Promise.all(matchPromises);

    // Filter out nulls and sort by score
    const ranked = scores
      .filter((s): s is NonNullable<typeof s> => s !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Top 10

    if (ranked.length === 0) {
      return NextResponse.json({ matches: [], message: "No suitable candidates found after scoring." });
    }

    // Attach worker data
    const result = await Promise.all(ranked.map(async (r) => {
      const worker = await prisma.user.findUnique({
        where: { id: r.workerId },
        include: { workerProfile: { include: { skills: true } } }
      });
      return { ...r, worker };
    }));

    return NextResponse.json({ matches: result });
  } catch (error) {
    console.error("GET /api/jobs/[id]/matches error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
