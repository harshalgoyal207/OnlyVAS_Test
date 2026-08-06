import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const profileSchema = z.object({
  photoUrl: z.string().url().optional().or(z.literal('')),
  videoIntroUrl: z.string().url().optional().or(z.literal('')),
  bio: z.string().max(1000).optional(),
  timezone: z.string().optional(),
  availability: z.string().optional(),
  expectedSalaryMin: z.number().int().min(0).optional().nullable(),
  expectedSalaryMax: z.number().int().min(0).optional().nullable(),
  careerLevel: z.string().optional(),
  portfolioLinks: z.string().optional(),
  pcSpecs: z.string().optional(),
  ram: z.string().optional(),
  internetSpeed: z.string().optional(),
  headset: z.string().optional(),
  backupInternet: z.string().optional(),
  workspace: z.string().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        skills: true,
        languages: true,
        employmentHistory: {
          orderBy: { startDate: 'desc' }
        },
      }
    });

    if (!profile) {
      // Auto-create an empty profile if they are a worker but don't have one
      if (session.user.role === 'WORKER') {
        profile = await prisma.workerProfile.create({
          data: { userId: session.user.id },
          include: {
            skills: true,
            languages: true,
            employmentHistory: true,
          }
        });
      } else {
        return NextResponse.json({ error: "Not a worker" }, { status: 403 });
      }
    }

    return NextResponse.json(profile);
  } catch (error) {
    console.error("GET /api/workers/me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = profileSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request data", details: result.error.errors }, { status: 400 });
    }

    const updatedProfile = await prisma.workerProfile.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        ...result.data,
      },
      update: result.data,
    });

    return NextResponse.json(updatedProfile);
  } catch (error) {
    console.error("PATCH /api/workers/me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
