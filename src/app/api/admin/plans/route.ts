import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const plans = await prisma.plan.findMany({
      orderBy: { priceMonthly: 'asc' }
    });

    return NextResponse.json(plans);
  } catch (error) {
    console.error("GET /api/admin/plans error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const data = await req.json();

    const plan = await prisma.plan.create({
      data: {
        name: data.name,
        priceMonthly: data.priceMonthly,
        stripePriceId: data.stripePriceId,
        features: data.features || []
      }
    });

    await prisma.auditLog.create({
      data: {
        adminId: user.id,
        action: "CREATE_PLAN",
        entityType: "PLAN",
        entityId: plan.id,
        details: JSON.stringify(plan)
      }
    });

    return NextResponse.json(plan, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/plans error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
