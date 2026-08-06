import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const featuredJobs = await prisma.featuredJob.findMany({
      include: {
        job: { select: { title: true } },
        agency: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(featuredJobs);
  } catch (error) {
    console.error("GET /api/admin/featured-jobs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
