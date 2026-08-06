"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function searchTalent(query: string, filters: any) {
  const session = await auth();
  if (!session || (session.user.role !== "EMPLOYER" && session.user.role !== "ADMIN")) {
    return [];
  }

  const { role, availability, careerLevel } = filters;

  const where: any = {
    role: "WORKER",
  };

  // Build the profile conditions based on filters
  const profileWhere: any = {};
  
  if (query) {
    profileWhere.OR = [
      { skills: { contains: query, mode: "insensitive" } },
      { bio: { contains: query, mode: "insensitive" } },
      { languages: { contains: query, mode: "insensitive" } }
    ];
  }

  if (availability) {
    profileWhere.availability = availability;
  }

  if (careerLevel) {
    profileWhere.careerLevel = careerLevel;
  }

  // Only include profile filter if it has keys
  if (Object.keys(profileWhere).length > 0) {
    where.workerProfile = profileWhere;
  }

  return await db.user.findMany({
    where,
    include: {
      workerProfile: true,
      verification: true,
    },
    take: 50, // Limit results
  });
}
