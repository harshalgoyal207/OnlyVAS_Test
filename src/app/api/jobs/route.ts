import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { hasPermission } from "@/lib/rbac";
import { Prisma } from "@prisma/client";

const createJobSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description is too short"),
  salary: z.string().min(1, "Salary is required"),
  role: z.string().min(1, "Role is required"),
  timezone: z.string().min(1, "Timezone is required"),
  employmentType: z.string().min(1, "Employment type is required"),
  region: z.string().optional(),
  shift: z.string().optional(),
  skills: z.string().optional(),
  agencyId: z.string().min(1, "Agency ID is required"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = createJobSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    // RBAC: Check if user has POST_JOB permission for this agency
    const isAuthorized = await hasPermission(session.user.id, result.data.agencyId, 'POST_JOB');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to post jobs for this agency." }, { status: 403 });
    }

    const job = await prisma.job.create({
      data: {
        title: result.data.title,
        description: result.data.description,
        salary: result.data.salary,
        role: result.data.role,
        timezone: result.data.timezone,
        employmentType: result.data.employmentType,
        region: result.data.region || null,
        shift: result.data.shift || null,
        skills: result.data.skills || null,
        employerId: session.user.id, // For legacy compatibility or tracking who actually posted it
        agencyId: result.data.agencyId,
      }
    });

    return NextResponse.json(job);
  } catch (error) {
    console.error("POST /api/jobs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Filters
    const keyword = searchParams.get('keyword');
    const salaryMin = searchParams.get('salaryMin');
    const salaryMax = searchParams.get('salaryMax');
    const timezone = searchParams.get('timezone');
    const experienceLevel = searchParams.get('experienceLevel');
    const role = searchParams.get('role');
    const language = searchParams.get('language');
    const employmentType = searchParams.get('employmentType');
    const region = searchParams.get('region');
    const shift = searchParams.get('shift');
    const agencyVerified = searchParams.get('agencyVerified');
    const datePostedAfter = searchParams.get('datePostedAfter');

    const where: Prisma.JobWhereInput = {
      status: 'PUBLISHED' // Only show open jobs on the public board
    };

    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } }
      ];
    }

    if (salaryMin) {
      where.salaryMin = { gte: parseInt(salaryMin) };
    }
    
    if (salaryMax) {
      where.salaryMax = { lte: parseInt(salaryMax) };
    }

    if (timezone) where.timezone = { contains: timezone, mode: 'insensitive' };
    if (experienceLevel) where.experienceLevel = experienceLevel;
    if (role) where.role = { contains: role, mode: 'insensitive' };
    if (language) where.language = { contains: language, mode: 'insensitive' };
    if (employmentType) where.employmentType = employmentType;
    if (region) where.region = { contains: region, mode: 'insensitive' };
    if (shift) where.shift = { contains: shift, mode: 'insensitive' };
    
    if (datePostedAfter) {
      where.createdAt = { gte: new Date(datePostedAfter) };
    }

    if (agencyVerified === 'true') {
      where.agency = {
        verificationStatus: 'VERIFIED'
      };
    }

    const [jobs, totalCount] = await Promise.all([
      prisma.job.findMany({
        where,
        include: {
          agency: {
            select: { name: true, verificationStatus: true, website: true }
          },
          featuredJob: {
            where: { active: true }
          }
        },
        orderBy: [
          { featuredJob: { active: 'desc' } },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit,
      }),
      prisma.job.count({ where })
    ]);

    return NextResponse.json({
      data: jobs,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit)
      }
    });

  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
