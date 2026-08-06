import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const assessments = await prisma.assessment.findMany({
      where: { isActive: true },
      orderBy: { title: "asc" }
    });

    return NextResponse.json(assessments);
  } catch (error) {
    console.error("GET /api/assessments error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
