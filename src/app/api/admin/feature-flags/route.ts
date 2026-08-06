import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const featureFlags = await prisma.featureFlag.findMany({
      orderBy: { key: 'asc' }
    });

    return NextResponse.json({ success: true, featureFlags });
  } catch (error) {
    console.error("GET feature flags error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
