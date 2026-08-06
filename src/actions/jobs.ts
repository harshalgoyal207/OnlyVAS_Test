"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function createJob(formData: FormData) {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const salary = formData.get("salary") as string;
    const role = formData.get("role") as string;
    const timezone = formData.get("timezone") as string;
    const employmentType = formData.get("employmentType") as string;
    const region = formData.get("region") as string;
    const shift = formData.get("shift") as string;
    const skills = formData.get("skills") as string;

    const job = await db.job.create({
      data: {
        title,
        description,
        salary,
        role,
        timezone,
        employmentType,
        region,
        shift,
        skills,
        employerId: session.user.id
      }
    });

    revalidatePath("/dashboard/employer/jobs");
    revalidatePath("/jobs");
    
    return { success: true, jobId: job.id };
  } catch (error) {
    console.error("Failed to create job:", error);
    return { success: false, error: "Failed to create job" };
  }
}

export async function getEmployerJobs() {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    throw new Error("Unauthorized");
  }

  return await db.job.findMany({
    where: { employerId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      _count: {
        select: { applications: true }
      }
    }
  });
}

export async function getAllPublishedJobs(filters?: any) {
  const where: any = { status: "PUBLISHED" };

  if (filters) {
    if (filters.q) {
      where.OR = [
        { title: { contains: filters.q, mode: "insensitive" } },
        { description: { contains: filters.q, mode: "insensitive" } },
        { skills: { contains: filters.q, mode: "insensitive" } }
      ];
    }
    if (filters.type) where.employmentType = filters.type;
    if (filters.role) where.role = filters.role;
    if (filters.timezone) where.timezone = { contains: filters.timezone, mode: "insensitive" };
  }

  return await db.job.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      employer: {
        select: {
          name: true,
          image: true
        }
      }
    }
  });
}
