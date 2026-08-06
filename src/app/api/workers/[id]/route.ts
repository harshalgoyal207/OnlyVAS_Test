import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    // Assuming anyone logged in (EMPLOYER or WORKER or ADMIN) can view public profiles.
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: id },
      include: {
        skills: true,
        languages: true,
        employmentHistory: {
          orderBy: { startDate: 'desc' }
        },
        user: {
          select: {
            name: true,
            email: true,
            image: true,
            createdAt: true,
          }
        }
      }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error(`GET /api/workers/[id] error:`, error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
