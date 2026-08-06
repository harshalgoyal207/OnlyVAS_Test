import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let trials;

    if (user.role === "WORKER") {
      trials = await prisma.trialShift.findMany({
        where: { workerId: user.id },
        include: {
          employer: { select: { fullName: true } },
          worker: { select: { fullName: true } },
          application: { include: { job: { select: { title: true } } } }
        },
        orderBy: { updatedAt: "desc" }
      });
    } else if (user.role === "EMPLOYER") {
      trials = await prisma.trialShift.findMany({
        where: { employerId: user.id },
        include: {
          employer: { select: { fullName: true } },
          worker: { select: { fullName: true } },
          application: { include: { job: { select: { title: true } } } }
        },
        orderBy: { updatedAt: "desc" }
      });
    } else if (user.role === "AGENCY") {
      trials = await prisma.trialShift.findMany({
        where: { agencyId: user.id },
        include: {
          employer: { select: { fullName: true } },
          worker: { select: { fullName: true } },
          application: { include: { job: { select: { title: true } } } }
        },
        orderBy: { updatedAt: "desc" }
      });
    } else {
      trials = [];
    }

    return NextResponse.json(trials);
  } catch (error) {
    console.error("GET /api/trial-shifts error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
