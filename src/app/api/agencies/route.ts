import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createAgencySchema = z.object({
  name: z.string().min(2, "Agency name must be at least 2 characters"),
  website: z.string().url().optional().or(z.literal("")),
  description: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== 'EMPLOYER') {
      return NextResponse.json({ error: "Unauthorized. Only employers can create agencies." }, { status: 401 });
    }

    const body = await req.json();
    const result = createAgencySchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    // Employers should probably only have one agency as owner for now, 
    // but the schema supports many. We'll just create it.
    const agency = await prisma.agency.create({
      data: {
        name: result.data.name,
        website: result.data.website || null,
        description: result.data.description || null,
        ownerId: session.user.id,
      }
    });

    return NextResponse.json(agency);
  } catch (error) {
    console.error("POST /api/agencies error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
