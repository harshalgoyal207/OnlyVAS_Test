import { prisma } from "./prisma";
import { pusherServer } from "./pusher";
import { sendEmail } from "./resend";

export type NotificationType =
  | "Application"
  | "Interview"
  | "Message"
  | "Review"
  | "Hire"
  | "Verification"
  | "Assessment"
  | "Offer"
  | "General";

export interface CreateNotificationParams {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  linkUrl?: string;
}

/**
 * Shared central notification service.
 * Inserts a Notification row in DB, broadcasts live event via Pusher, and sends an email via Resend safely.
 */
export async function createNotification({
  userId,
  type,
  title,
  body,
  linkUrl,
}: CreateNotificationParams) {
  try {
    // 1. Insert DB row
    const notification = await prisma.notification.create({
      data: {
        userId,
        type,
        title,
        body,
        linkUrl,
      },
    });

    // 2. Fetch unread count for real-time badge update
    const unreadCount = await prisma.notification.count({
      where: {
        userId,
        readAt: null,
      },
    });

    // 3. Broadcast real-time Pusher events
    try {
      await pusherServer.trigger(`user-${userId}`, "new-notification", {
        notification,
        unreadCount,
      });
      await pusherServer.trigger(`user-${userId}`, "unread-count-updated", {
        unreadCount,
      });
    } catch (pusherErr) {
      console.error("[Notifications] Pusher trigger failed:", pusherErr);
    }

    // 4. Send Email via Resend safely (non-blocking)
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, name: true },
      });

      if (user?.email) {
        const html = `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;">
            <h2 style="color: #0f172a; margin-top: 0;">${title}</h2>
            <p style="color: #334155; font-size: 16px; line-height: 1.5;">${body}</p>
            ${
              linkUrl
                ? `<a href="${process.env.NEXTAUTH_URL || 'https://onlyvas.com'}${linkUrl}" style="display: inline-block; background-color: #00c3f9; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; margin-top: 12px;">View Details</a>`
                : ""
            }
            <hr style="margin-top: 24px; border: none; border-top: 1px solid #e2e8f0;" />
            <p style="color: #94a3b8; font-size: 12px;">OnlyVAs Notification Center</p>
          </div>
        `;

        await sendEmail({
          to: user.email,
          subject: `[ONLYVAs] ${title}`,
          html,
        });
      }
    } catch (emailErr) {
      console.error("[Notifications] Resend email delivery failed:", emailErr);
    }

    return notification;
  } catch (error) {
    console.error("[Notifications] createNotification error:", error);
    throw error;
  }
}
