import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const skillSchema = z.object({
  skillName: z.string().min(1, "Skill name is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = skillSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request data", details: result.error.errors }, { status: 400 });
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const skill = await prisma.workerSkill.create({
      data: {
        workerId: profile.id,
        skillName: result.data.skillName,
      }
    });

    return NextResponse.json(skill);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Skill already exists" }, { status: 409 });
    }
    console.error("POST /api/workers/me/skills error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(req.url);
    const skillId = url.searchParams.get("id");

    if (!skillId) {
      return NextResponse.json({ error: "Skill ID is required" }, { status: 400 });
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Ensure they only delete their own skill
    const skill = await prisma.workerSkill.findUnique({
      where: { id: skillId }
    });

    if (!skill || skill.workerId !== profile.id) {
      return NextResponse.json({ error: "Skill not found or unauthorized" }, { status: 404 });
    }

    await prisma.workerSkill.delete({
      where: { id: skillId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/workers/me/skills error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
