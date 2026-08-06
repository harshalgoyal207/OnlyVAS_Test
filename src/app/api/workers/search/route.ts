import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    // Only EMPLOYER/Agencies should be searching workers realistically, or anyone logged in depending on rules
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const skills = searchParams.get("skills"); // Comma separated
    const timezone = searchParams.get("timezone");
    const language = searchParams.get("language");
    const experienceLevel = searchParams.get("experience");
    const availability = searchParams.get("availability");

    const where: Prisma.WorkerProfileWhereInput = {};

    if (timezone) {
      where.timezone = { contains: timezone, mode: 'insensitive' };
    }
    
    if (experienceLevel) {
      where.careerLevel = experienceLevel;
    }

    if (availability) {
      where.availability = availability;
    }

    if (language) {
      where.languages = {
        some: {
          language: { contains: language, mode: 'insensitive' }
        }
      };
    }

    if (skills) {
      const skillArray = skills.split(',').map(s => s.trim()).filter(Boolean);
      if (skillArray.length > 0) {
        // Must have ALL these skills (or change to 'some' for ANY)
        where.AND = skillArray.map(skill => ({
          skills: {
            some: {
              skillName: { contains: skill, mode: 'insensitive' }
            }
          }
        }));
      }
    }

    const workers = await prisma.workerProfile.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            image: true,
          }
        },
        skills: true,
        languages: true,
        employmentHistory: {
          orderBy: { startDate: 'desc' },
          take: 1
        }
      },
      take: 50 // limit results
    });

    return NextResponse.json(workers);
  } catch (error) {
    console.error("GET /api/workers/search error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
