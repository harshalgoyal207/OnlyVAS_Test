import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const applications = await prisma.application.findMany({
      where: { workerId: session.user.id },
      include: {
        job: {
          select: {
            title: true,
            salary: true,
            salaryMin: true,
            salaryMax: true,
            agency: { select: { name: true } }
          }
        },
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("GET /api/worker/applications error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
