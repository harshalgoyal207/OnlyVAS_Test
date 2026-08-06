import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const employmentSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  roleTitle: z.string().min(1, "Role title is required"),
  startDate: z.string().datetime({ message: "Invalid start date format" }),
  endDate: z.string().datetime().optional().nullable(),
  description: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'WORKER') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = employmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request data", details: result.error.errors }, { status: 400 });
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const employment = await prisma.employmentHistory.create({
      data: {
        workerId: profile.id,
        companyName: result.data.companyName,
        roleTitle: result.data.roleTitle,
        startDate: new Date(result.data.startDate),
        endDate: result.data.endDate ? new Date(result.data.endDate) : null,
        description: result.data.description,
      }
    });

    return NextResponse.json(employment);
  } catch (error) {
    console.error("POST /api/workers/me/employment error:", error);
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
    const employmentId = url.searchParams.get("id");

    if (!employmentId) {
      return NextResponse.json({ error: "Employment ID is required" }, { status: 400 });
    }

    const profile = await prisma.workerProfile.findUnique({
      where: { userId: session.user.id }
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const employment = await prisma.employmentHistory.findUnique({
      where: { id: employmentId }
    });

    if (!employment || employment.workerId !== profile.id) {
      return NextResponse.json({ error: "Employment not found or unauthorized" }, { status: 404 });
    }

    await prisma.employmentHistory.delete({
      where: { id: employmentId }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/workers/me/employment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
