"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

import { pusherServer } from "@/lib/pusher";

export async function createNotification(userId: string, title: string, message: string, link?: string) {
  try {
    const notification = await db.notification.create({
      data: {
        userId,
        title,
        message,
        link
      }
    });

    try {
      await pusherServer.trigger(userId, 'notifications:new', notification);
    } catch (e) {
      console.error("Pusher notification trigger error", e);
    }

    return { success: true };
  } catch (error) {
    console.error("Failed to create notification", error);
    return { success: false };
  }
}

export async function getNotifications() {
  const session = await auth();
  if (!session) return [];

  return await db.notification.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 10
  });
}

export async function markNotificationsAsRead() {
  const session = await auth();
  if (!session) return;

  await db.notification.updateMany({
    where: { userId: session.user.id, isRead: false },
    data: { isRead: true }
  });
  revalidatePath("/dashboard");
}
