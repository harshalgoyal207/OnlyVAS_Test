import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const workerLeadSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  whatsapp: z.string().optional(),
  country: z.string().optional(),
  role: z.string().optional(),
  experience: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    // In a real app, we would add rate limiting here using Upstash/Redis or similar.
    
    const body = await req.json();
    const result = workerLeadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    // We allow duplicate emails to let users update their details or re-register.
    const lead = await prisma.lead.create({
      data: {
        type: "WORKER",
        name: result.data.name,
        email: result.data.email,
        whatsapp: result.data.whatsapp,
        country: result.data.country,
        role: result.data.role,
        experience: result.data.experience,
      }
    });

    return NextResponse.json({ success: true, lead });
  } catch (error) {
    console.error("POST worker lead error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
