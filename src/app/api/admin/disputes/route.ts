import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user || user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const category = searchParams.get("category");

    const where: any = {};
    if (status) where.status = status;
    if (category) where.category = category;

    const disputes = await prisma.dispute.findMany({
      where,
      include: {
        filedBy: { select: { id: true, fullName: true, role: true } },
        against: { select: { id: true, fullName: true, role: true } },
        hire: {
          select: {
            id: true,
            application: { select: { job: { select: { title: true } } } }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(disputes);
  } catch (error) {
    console.error("GET /api/admin/disputes error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
