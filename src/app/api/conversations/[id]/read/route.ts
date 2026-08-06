import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conversationId = params.id;
    const userId = session.user.id;

    // Verify access
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { employerId: true, workerId: true }
    });

    if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (conversation.employerId !== userId && conversation.workerId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Mark all unread messages from the OTHER sender as read
    const result = await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        read: false
      },
      data: {
        read: true,
        readAt: new Date()
      }
    });

    if (result.count > 0) {
      // Trigger a pusher event to update read receipts on the other client's screen
      try {
        await pusherServer.trigger(`private-conversation-${conversationId}`, 'messages-read', {
          readBy: userId,
          count: result.count,
          readAt: new Date().toISOString()
        });
      } catch (err) {
        console.error("Pusher trigger failed:", err);
      }
    }

    return NextResponse.json({ success: true, count: result.count });
  } catch (error) {
    console.error("POST read error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
