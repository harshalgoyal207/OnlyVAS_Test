"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getWorkerProfile() {
  const session = await auth();

  if (!session || session.user.role !== "WORKER") {
    return null;
  }

  return await db.workerProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      skills: true,
      languages: true,
      employmentHistory: {
        orderBy: { startDate: 'desc' }
      }
    }
  });
}

export async function updateWorkerProfile(formData: FormData) {
  const session = await auth();

  if (!session || session.user.role !== "WORKER") {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const bio = formData.get("bio") as string;
    const skills = formData.get("skills") as string;
    const languages = formData.get("languages") as string;
    const availability = formData.get("availability") as string;
    const careerLevel = formData.get("careerLevel") as string;
    const portfolioLinks = formData.get("portfolioLinks") as string;
    const timezone = formData.get("timezone") as string;
    const videoIntroUrl = formData.get("videoIntroUrl") as string;
    const expectedSalaryStr = formData.get("expectedSalary") as string;
    const expectedSalary = expectedSalaryStr ? parseInt(expectedSalaryStr, 10) : null;

    // Infrastructure
    const pcSpecs = formData.get("pcSpecs") as string;
    const ram = formData.get("ram") as string;
    const internetSpeed = formData.get("internetSpeed") as string;
    const headset = formData.get("headset") as string;
    const backupInternet = formData.get("backupInternet") as string;
    const workspace = formData.get("workspace") as string;

    await db.workerProfile.upsert({
      where: { userId: session.user.id },
      update: {
        bio,
        skills,
        languages,
        availability,
        careerLevel,
        portfolioLinks,
        timezone,
        videoIntroUrl,
        expectedSalary,
        pcSpecs,
        ram,
        internetSpeed,
        headset,
        backupInternet,
        workspace
      },
      create: {
        userId: session.user.id,
        bio,
        skills,
        languages,
        availability,
        careerLevel,
        portfolioLinks,
        timezone,
        videoIntroUrl,
        expectedSalary,
        pcSpecs,
        ram,
        internetSpeed,
        headset,
        backupInternet,
        workspace
      }
    });

    revalidatePath("/dashboard/talent");
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile:", error);
    return { success: false, error: "Failed to update profile" };
  }
}
