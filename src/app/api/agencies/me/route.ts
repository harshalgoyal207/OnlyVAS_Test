import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Try to find the agency they own first
    let agency = await prisma.agency.findFirst({
      where: { ownerId: session.user.id }
    });

    // If they don't own one, find one they are a member of
    if (!agency) {
      const membership = await prisma.agencyMember.findFirst({
        where: { userId: session.user.id, status: 'ACTIVE' },
        include: { agency: true }
      });
      if (membership) {
        agency = membership.agency;
      }
    }

    if (!agency) {
      return NextResponse.json({ error: "No agency found" }, { status: 404 });
    }

    return NextResponse.json(agency);
  } catch (error) {
    console.error("GET /api/agencies/me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
