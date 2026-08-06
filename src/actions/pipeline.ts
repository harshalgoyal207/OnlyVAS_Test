"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateApplicationStatus(applicationId: string, status: string) {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    return { success: false, error: "Unauthorized" };
  }

  try {
    // Verify employer owns this job
    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: { job: true }
    });

    if (!application || application.job.employerId !== session.user.id) {
      return { success: false, error: "Unauthorized access to application" };
    }

    await db.application.update({
      where: { id: applicationId },
      data: { status }
    });

    revalidatePath(`/dashboard/employer/jobs/${application.jobId}/applicants`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update status:", error);
    return { success: false, error: "Failed to update status" };
  }
}
