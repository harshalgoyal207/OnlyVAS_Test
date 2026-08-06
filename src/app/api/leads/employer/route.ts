import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const employerLeadSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  agencyName: z.string().optional(),
  website: z.string().optional(),
  hiringNeeds: z.string().optional(),
  teamSize: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    // Rate limiting would go here
    
    const body = await req.json();
    const result = employerLeadSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const lead = await prisma.lead.create({
      data: {
        type: "EMPLOYER",
        name: result.data.name,
        email: result.data.email,
        agencyName: result.data.agencyName,
        website: result.data.website,
        hiringNeeds: result.data.hiringNeeds,
        teamSize: result.data.teamSize,
      }
    });

    return NextResponse.json({ success: true, lead });
  } catch (error) {
    console.error("POST employer lead error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
