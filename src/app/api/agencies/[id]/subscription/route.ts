import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";
import { hasActivePlan } from "@/lib/billing";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const agency = await prisma.agency.findUnique({
      where: { id: params.id },
      include: { 
        subscription: { include: { plan: true } }
      }
    });

    if (!agency) {
      return NextResponse.json({ error: "Agency not found" }, { status: 404 });
    }
    
    // Check membership (admin, owner, etc.)
    const isOwner = agency.ownerId === user.id;
    const isMember = await prisma.agencyMember.findFirst({
      where: { agencyId: agency.id, userId: user.id }
    });

    if (!isOwner && !isMember && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (!agency.subscription) {
      return NextResponse.json({ subscription: null });
    }

    // Determine effectively active (for UI representation)
    // If canceled but period hasn't ended, it's effectively active but canceling.
    const now = new Date();
    const isActive = agency.subscription.status === "Active" || 
                     agency.subscription.status === "Trialing" || 
                     (agency.subscription.status === "Canceled" && agency.subscription.currentPeriodEnd > now);

    return NextResponse.json({ 
      subscription: {
        ...agency.subscription,
        isActive
      }
    });
  } catch (error) {
    console.error("GET /api/agencies/[id]/subscription error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
