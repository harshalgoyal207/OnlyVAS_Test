import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

const disputeSchema = z.object({
  category: z.enum(["PAYMENT", "CONDUCT", "NOSHOW", "QUALITY", "OTHER"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  hireId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = disputeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors }, { status: 400 });
    }

    const { category, description, hireId } = result.data;
    let againstId = "";

    // If a hireId is provided, we can determine the againstId automatically and verify participation
    if (hireId) {
      const hire = await prisma.hire.findUnique({
        where: { id: hireId }
      });

      if (!hire) {
        return NextResponse.json({ error: "Hire not found" }, { status: 404 });
      }

      if (hire.workerId !== user.id && hire.employerId !== user.id) {
        return NextResponse.json({ error: "You are not a participant in this hire" }, { status: 403 });
      }

      againstId = user.id === hire.workerId ? hire.employerId : hire.workerId;
    } else {
      // If no hireId is provided, we need an againstId to be passed in. (But the schema currently relies on hireId for now, or we'd need againstId in the payload if hireId is optional for other reasons).
      // Let's enforce that for now, hireId is required to file a dispute from the UI, or we need to pass againstId explicitly.
      return NextResponse.json({ error: "hireId is required to file a dispute currently" }, { status: 400 });
    }

    const dispute = await prisma.dispute.create({
      data: {
        category,
        description,
        hireId,
        filedById: user.id,
        againstId,
        status: "OPEN"
      }
    });

    // Notify the other party
    await prisma.notification.create({
      data: {
        userId: againstId,
        type: "DISPUTE_FILED",
        message: `A dispute has been filed against you regarding a hire.`,
        read: false
      }
    });

    return NextResponse.json(dispute, { status: 201 });

  } catch (error) {
    console.error("POST /api/disputes error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const disputes = await prisma.dispute.findMany({
      where: {
        OR: [
          { filedById: user.id },
          { againstId: user.id }
        ]
      },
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
    console.error("GET /api/disputes error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
