import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/rbac";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: agencyId } = params;

    // RBAC: Check if user has MANAGE_TEAM or at least is a member
    // Actually, any active member might need to see the team list. Let's say VIEW_PIPELINE is the baseline for being part of the team.
    const isAuthorized = await hasPermission(session.user.id, agencyId, 'VIEW_PIPELINE');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have access to this agency." }, { status: 403 });
    }

    const members = await prisma.agencyMember.findMany({
      where: { agencyId, status: { not: 'REMOVED' } },
      include: {
        user: {
          select: { name: true, email: true, image: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    });

    return NextResponse.json(members);
  } catch (error) {
    console.error("GET /api/agencies/[id]/team error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
