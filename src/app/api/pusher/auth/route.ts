import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { pusherServer } from "@/lib/pusher";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Pusher sends form data
    const formData = await req.formData();
    const socketId = formData.get("socket_id") as string;
    const channelName = formData.get("channel_name") as string;

    if (!socketId || !channelName) {
      return NextResponse.json({ error: "Missing socket_id or channel_name" }, { status: 400 });
    }

    // Check authorization for the channel
    let isAuthorized = false;

    if (channelName.startsWith("private-user-")) {
      const targetUserId = channelName.replace("private-user-", "");
      isAuthorized = targetUserId === session.user.id;
    } else if (channelName.startsWith("private-worker-")) {
      // Legacy or other feature channel
      const targetUserId = channelName.replace("private-worker-", "");
      isAuthorized = targetUserId === session.user.id;
    } else if (channelName.startsWith("private-employer-")) {
      const targetUserId = channelName.replace("private-employer-", "");
      isAuthorized = targetUserId === session.user.id;
    } else if (channelName.startsWith("private-conversation-")) {
      const conversationId = channelName.replace("private-conversation-", "");
      
      const conversation = await prisma.conversation.findUnique({
        where: { id: conversationId },
        select: { employerId: true, workerId: true }
      });

      if (conversation) {
        isAuthorized = conversation.employerId === session.user.id || conversation.workerId === session.user.id;
      }
    }

    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have access to this channel" }, { status: 403 });
    }

    const authResponse = pusherServer.authorizeChannel(socketId, channelName);
    return NextResponse.json(authResponse);

  } catch (error) {
    console.error("Pusher Auth error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
