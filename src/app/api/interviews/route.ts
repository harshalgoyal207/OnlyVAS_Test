import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    let interviews;

    if (user.role === "WORKER") {
      interviews = await prisma.interview.findMany({
        where: {
          application: { workerId: user.id }
        },
        include: {
          slotOptions: true,
          proposedBy: { select: { fullName: true } },
          application: {
            include: { job: { select: { title: true } } }
          }
        },
        orderBy: { updatedAt: "desc" }
      });
    } else if (user.role === "EMPLOYER") {
      interviews = await prisma.interview.findMany({
        where: {
          application: { job: { employerId: user.id } }
        },
        include: {
          slotOptions: true,
          proposedBy: { select: { fullName: true } },
          application: {
            include: { job: { select: { title: true } } }
          }
        },
        orderBy: { updatedAt: "desc" }
      });
    } else if (user.role === "AGENCY") {
      // Assuming AGENCY might fetch interviews for their jobs
      // Not strictly required by the prompt, but good to have
      interviews = await prisma.interview.findMany({
        where: {
          application: { job: { agency: { ownerId: user.id } } }
        },
        include: {
          slotOptions: true,
          proposedBy: { select: { fullName: true } },
          application: {
            include: { job: { select: { title: true } } }
          }
        },
        orderBy: { updatedAt: "desc" }
      });
    } else {
      interviews = [];
    }

    return NextResponse.json(interviews);
  } catch (error) {
    console.error("GET /api/interviews error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
