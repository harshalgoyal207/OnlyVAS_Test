import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getUser } from "@/lib/auth";

const messageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty"),
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const disputeId = params.id;
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId }
    });

    if (!dispute) {
      return NextResponse.json({ error: "Dispute not found" }, { status: 404 });
    }

    // RBAC: Only filedBy, against, or ADMIN can post/view
    if (dispute.filedById !== user.id && dispute.againstId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Not a participant in this dispute" }, { status: 403 });
    }

    const body = await req.json();
    const result = messageSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.errors }, { status: 400 });
    }

    const message = await prisma.disputeMessage.create({
      data: {
        disputeId,
        authorId: user.id,
        content: result.data.content
      }
    });

    // Determine who to notify
    const notifyUserIds = [];
    if (user.id !== dispute.filedById) notifyUserIds.push(dispute.filedById);
    if (user.id !== dispute.againstId) notifyUserIds.push(dispute.againstId);
    
    // Create notifications
    for (const notifyUserId of notifyUserIds) {
      await prisma.notification.create({
        data: {
          userId: notifyUserId,
          type: "DISPUTE_MESSAGE",
          message: `New message on dispute from ${user.fullName}`,
          read: false
        }
      });
    }

    return NextResponse.json(message, { status: 201 });

  } catch (error) {
    console.error("POST /api/disputes/[id]/messages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const disputeId = params.id;
    const dispute = await prisma.dispute.findUnique({
      where: { id: disputeId }
    });

    if (!dispute) {
      return NextResponse.json({ error: "Dispute not found" }, { status: 404 });
    }

    // RBAC check
    if (dispute.filedById !== user.id && dispute.againstId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const messages = await prisma.disputeMessage.findMany({
      where: { disputeId },
      include: {
        author: { select: { id: true, fullName: true, role: true } }
      },
      orderBy: { createdAt: "asc" }
    });

    return NextResponse.json(messages);

  } catch (error) {
    console.error("GET /api/disputes/[id]/messages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
