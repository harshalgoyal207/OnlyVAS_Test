import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "UNDER_REVIEW";

    const attempts = await prisma.assessmentAttempt.findMany({
      where: { status },
      include: {
        worker: { select: { name: true, email: true } },
        assessment: { select: { title: true, category: true } }
      },
      orderBy: { submittedAt: "asc" }
    });

    return NextResponse.json(attempts);
  } catch (error) {
    console.error("GET /api/admin/attempts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
