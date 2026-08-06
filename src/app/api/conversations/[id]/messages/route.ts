import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { createNotification } from "@/lib/notifications";
import { z } from "zod";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conversationId = params.id;
    const { searchParams } = new URL(req.url);
    const cursor = searchParams.get('cursor'); // optional, for pagination

    // Ensure participation
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { employerId: true, workerId: true }
    });

    if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (conversation.employerId !== session.user.id && conversation.workerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      take: 50,
      ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(messages.reverse()); // Send oldest first to the client
  } catch (error) {
    console.error("GET messages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

const sendMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty"),
  attachmentUrl: z.string().optional().nullable(),
  attachmentType: z.string().optional().nullable()
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conversationId = params.id;
    const body = await req.json();
    const result = sendMessageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { employerId: true, workerId: true }
    });

    if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (conversation.employerId !== session.user.id && conversation.workerId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const recipientId = conversation.employerId === session.user.id ? conversation.workerId : conversation.employerId;

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: session.user.id,
        content: result.data.content,
        attachmentUrl: result.data.attachmentUrl,
        attachmentType: result.data.attachmentType,
        read: false
      }
    });

    // Update conversation lastMessageAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() }
    });

    // Send centralized notification (DB + Pusher + Email)
    const senderName = session.user.name || "Someone";
    await createNotification({
      userId: recipientId,
      type: "Message",
      title: `New Message from ${senderName}`,
      body: result.data.content.length > 100 ? `${result.data.content.substring(0, 100)}...` : result.data.content,
      linkUrl: `/dashboard/messages?conversationId=${conversationId}`
    });

    // Trigger Pusher events
    try {
      // 1. To the conversation channel (so the open chat window updates)
      await pusherServer.trigger(`private-conversation-${conversationId}`, 'new-message', message);
      
      // 2. To the recipient's personal channel (so their global unread badge updates)
      await pusherServer.trigger(`private-user-${recipientId}`, 'new-message-alert', {
        conversationId,
        messageId: message.id
      });
    } catch (err) {
      console.error("Pusher trigger failed:", err);
    }

    return NextResponse.json(message);
  } catch (error) {
    console.error("POST messages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
