import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Fetch all conversations where the user is either employer or worker
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [
          { employerId: userId },
          { workerId: userId }
        ]
      },
      include: {
        employer: { select: { id: true, name: true, image: true } },
        worker: { select: { id: true, name: true, image: true } },
        job: { select: { id: true, title: true } },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        },
        _count: {
          select: {
            messages: {
              where: {
                read: false,
                senderId: { not: userId }
              }
            }
          }
        }
      },
      orderBy: { lastMessageAt: 'desc' }
    });

    // Format for client
    const formatted = conversations.map(c => {
      const isEmployer = c.employerId === userId;
      const otherUser = isEmployer ? c.worker : c.employer;
      
      return {
        id: c.id,
        otherUser,
        job: c.job,
        lastMessageAt: c.lastMessageAt,
        lastMessage: c.messages[0] || null,
        unreadCount: c._count.messages
      };
    });

    return NextResponse.json(formatted);

  } catch (error) {
    console.error("GET /api/conversations error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

const createConversationSchema = z.object({
  workerId: z.string().min(1),
  employerId: z.string().min(1),
  jobId: z.string().optional()
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = createConversationSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const { workerId, employerId, jobId } = result.data;

    // Ensure the caller is one of the participants
    if (session.user.id !== workerId && session.user.id !== employerId) {
      return NextResponse.json({ error: "Forbidden: You must be a participant to create a conversation." }, { status: 403 });
    }

    // Try to find existing first
    // Due to the @@unique([employerId, workerId, jobId]) constraint, we use that or just a where clause.
    // However, jobId is optional in our input, but prisma handles nulls cautiously. Let's do findFirst.
    let conversation = await prisma.conversation.findFirst({
      where: {
        employerId,
        workerId,
        jobId: jobId || null
      }
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          employerId,
          workerId,
          jobId: jobId || null
        }
      });
    }

    return NextResponse.json(conversation);

  } catch (error) {
    console.error("POST /api/conversations error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
