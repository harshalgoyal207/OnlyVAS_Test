import { NextRequest, NextResponse } from "next/server";
import { isVerified } from "@/lib/verification/status";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const subjectType = searchParams.get("subjectType") as "WORKER" | "AGENCY";
    const subjectId = searchParams.get("subjectId");

    if (!subjectType || !subjectId) {
      return NextResponse.json({ error: "Missing subjectType or subjectId" }, { status: 400 });
    }

    const verified = await isVerified(subjectType, subjectId);
    
    // Also get the current status for the form
    const latest = await prisma.verification.findFirst({
      where: { subjectType, subjectId },
      orderBy: { createdAt: "desc" },
      select: { status: true, expiresAt: true, createdAt: true }
    });

    return NextResponse.json({ 
      isVerified: verified, 
      status: latest?.status || "NOT_STARTED",
      expiresAt: latest?.expiresAt,
      lastAttemptAt: latest?.createdAt
    });
  } catch (error) {
    console.error("GET /api/verifications/status error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
