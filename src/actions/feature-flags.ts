"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getFeatureFlags() {
  return await db.featureFlag.findMany();
}

export async function toggleFeatureFlag(key: string, isActive: boolean) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return { success: false, error: "Unauthorized" };

  try {
    await db.featureFlag.upsert({
      where: { key },
      update: { isActive },
      create: { key, isActive }
    });

    revalidatePath("/");
    revalidatePath("/dashboard/admin");
    return { success: true };
  } catch (error) {
    console.error("Failed to toggle feature flag:", error);
    return { success: false, error: "Failed to toggle flag" };
  }
}
