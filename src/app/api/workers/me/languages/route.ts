import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const languageSchema = z.object({
  language: z.string().min(1, "Language is required"),
  proficiency: z.string().min(1, "Proficiency is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = languageSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request data", details: result.error.errors }, { status: 400 });
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const language = await prisma.workerLanguage.create({
      data: {
        workerId: profile.id,
        language: result.data.language,
        proficiency: result.data.proficiency,
      }
    });

    return NextResponse.json(language);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return NextResponse.json({ error: "Language already exists" }, { status: 409 });
    }
    console.error("POST /api/workers/me/languages error:", error);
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
    const languageId = url.searchParams.get("id");

    if (!languageId) {
      return NextResponse.json({ error: "Language ID is required" }, { status: 400 });
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const language = await prisma.workerLanguage.findUnique({
      where: { id: languageId }
    });

    if (!language || language.workerId !== profile.id) {
      return NextResponse.json({ error: "Language not found or unauthorized" }, { status: 404 });
    }

    await prisma.workerLanguage.delete({
      where: { id: languageId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/workers/me/languages error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
