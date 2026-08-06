import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    // Privacy Rule: Only authenticated users can view a worker's infrastructure setup
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized. Please log in to view infrastructure details." }, { status: 401 });
    }

    const infrastructure = await prisma.infrastructureCheck.findUnique({
      where: { workerId: params.id }
    });

    if (!infrastructure) {
      return NextResponse.json({ error: "Infrastructure info not provided" }, { status: 404 });
    }

    return NextResponse.json(infrastructure);
  } catch (error) {
    console.error("GET /api/workers/[id]/infrastructure error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
