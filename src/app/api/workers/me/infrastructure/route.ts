import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const infrastructureSchema = z.object({
  pcSpecs: z.string().min(1, "PC Specs are required"),
  internetType: z.string().min(1, "Internet type is required"),
  internetSpeedMbps: z.number().positive("Internet speed must be positive").nullable().optional(),
  ramGb: z.number().positive("RAM must be a positive number").max(512, "RAM value is unrealistically high"),
  hasHeadset: z.boolean(),
  hasBackupInternet: z.boolean(),
  backupInternetDetails: z.string().nullable().optional(),
  hasBackupPower: z.boolean(),
  backupPowerDetails: z.string().nullable().optional(),
  workspaceDescription: z.string().min(1, "Workspace description is required")
});

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const infrastructure = await prisma.infrastructureCheck.findUnique({
      where: { workerId: session.user.id }
    });

    return NextResponse.json(infrastructure || null);
  } catch (error) {
    console.error("GET /api/workers/me/infrastructure error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "WORKER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const result = infrastructureSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const data = result.data;
    
    // Clear out backup details if the boolean is false to ensure consistent state
    if (!data.hasBackupInternet) data.backupInternetDetails = null;
    if (!data.hasBackupPower) data.backupPowerDetails = null;

    const infrastructure = await prisma.infrastructureCheck.upsert({
      where: { workerId: session.user.id },
      create: {
        workerId: session.user.id,
        ...data,
        lastUpdated: new Date()
      },
      update: {
        ...data,
        lastUpdated: new Date()
      }
    });

    return NextResponse.json({ success: true, infrastructure });
  } catch (error) {
    console.error("PATCH /api/workers/me/infrastructure error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
