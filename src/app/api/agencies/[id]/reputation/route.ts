import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recalculateAgencyScore } from "@/lib/agency-reputation";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    let reputation = await prisma.agencyReputation.findUnique({
      where: { agencyId: params.id }
    });

    // Lazy initialization for new agencies so UI never crashes and doesn't unfairly display 0/100
    if (!reputation) {
      // Check if agency exists
      const agency = await prisma.agency.findUnique({ where: { id: params.id } });
      if (!agency) {
        return NextResponse.json({ error: "Agency not found" }, { status: 404 });
      }

      await recalculateAgencyScore(params.id);
      reputation = await prisma.agencyReputation.findUnique({
        where: { agencyId: params.id }
      });
    }

    return NextResponse.json(reputation);
  } catch (error) {
    console.error("GET /api/agencies/[id]/reputation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
