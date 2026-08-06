"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { pusherServer } from "@/lib/pusher";

export async function getConversations() {
  const session = await auth();

  if (!session) {
    return [];
  }

  const userId = session.user.id;
  const isEmployer = session.user.role === "EMPLOYER";

  return await db.conversation.findMany({
    where: isEmployer ? { employerId: userId } : { workerId: userId },
    include: {
      employer: { select: { id: true, name: true, image: true } },
      worker: { select: { id: true, name: true, image: true } },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    },
    orderBy: { updatedAt: 'desc' }
  });
}

export async function getMessages(conversationId: string) {
  const session = await auth();

  if (!session) {
    return [];
  }

  const conversation = await db.conversation.findUnique({
    where: { id: conversationId },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' },
        include: {
          sender: { select: { id: true, name: true } }
        }
      }
    }
  });

  // Verify access
  if (!conversation || (conversation.employerId !== session.user.id && conversation.workerId !== session.user.id)) {
    return [];
  }

  return conversation.messages;
}

export async function sendMessage(conversationId: string, content: string) {
  const session = await auth();

  if (!session) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const conversation = await db.conversation.findUnique({
      where: { id: conversationId }
    });

    if (!conversation || (conversation.employerId !== session.user.id && conversation.workerId !== session.user.id)) {
      return { success: false, error: "Unauthorized access" };
    }

    const newMessage = await db.message.create({
      data: {
        conversationId,
        senderId: session.user.id,
        content
      }
    });

    try {
      await pusherServer.trigger(conversationId, 'messages:new', newMessage);
    } catch (e) {
      console.error("Pusher trigger error", e);
    }

    // Update conversation timestamp
    await db.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() }
    });

    revalidatePath("/dashboard/messages");
    return { success: true };
  } catch (error) {
    console.error("Failed to send message:", error);
    return { success: false, error: "Failed to send message" };
  }
}

export async function startConversation(workerId: string) {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    return { success: false, error: "Only employers can initiate conversations" };
  }

  try {
    const existing = await db.conversation.findUnique({
      where: {
        employerId_workerId: {
          employerId: session.user.id,
          workerId
        }
      }
    });

    if (existing) {
      return { success: true, conversationId: existing.id };
    }

    const conversation = await db.conversation.create({
      data: {
        employerId: session.user.id,
        workerId
      }
    });

    revalidatePath("/dashboard/messages");
    return { success: true, conversationId: conversation.id };
  } catch (error) {
    console.error("Failed to start conversation:", error);
    return { success: false, error: "Failed to start conversation" };
  }
}
