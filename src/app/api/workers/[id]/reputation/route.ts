import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recalculateWorkerReputation } from "@/lib/reputation";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    let reputation = await prisma.workerReputation.findUnique({
      where: { workerId: params.id }
    });

    // Lazy initialization for new workers so UI never crashes on null
    if (!reputation) {
      // Check if user exists
      const user = await prisma.user.findUnique({ where: { id: params.id, role: "WORKER" } });
      if (!user) {
        return NextResponse.json({ error: "Worker not found" }, { status: 404 });
      }

      await recalculateWorkerReputation(params.id);
      reputation = await prisma.workerReputation.findUnique({
        where: { workerId: params.id }
      });
    }

    return NextResponse.json(reputation);
  } catch (error) {
    console.error("GET /api/workers/[id]/reputation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
