"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function submitApplication(jobId: string, formData: FormData) {
  const session = await auth();

  if (!session || session.user.role !== "WORKER") {
    return { success: false, error: "Only verified workers can apply for jobs." };
  }

  try {
    const coverLetter = formData.get("coverLetter") as string;

    const existingApplication = await db.application.findUnique({
      where: {
        jobId_workerId: {
          jobId,
          workerId: session.user.id
        }
      }
    });

    if (existingApplication) {
      return { success: false, error: "You have already applied for this job." };
    }

    await db.application.create({
      data: {
        jobId,
        workerId: session.user.id,
        coverLetter
      }
    });

    revalidatePath(`/jobs/${jobId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to submit application:", error);
    return { success: false, error: "Failed to submit application" };
  }
}

export async function getJobApplicants(jobId: string) {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    throw new Error("Unauthorized");
  }

  // Ensure this employer owns this job
  const job = await db.job.findUnique({
    where: { id: jobId }
  });

  if (!job || job.employerId !== session.user.id) {
    throw new Error("Unauthorized access to job");
  }

  return await db.application.findMany({
    where: { jobId },
    include: {
      worker: {
        select: {
          name: true,
          email: true,
          image: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  });
}

export async function updateApplicationStatus(applicationId: string, status: string) {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const application = await db.application.findUnique({
      where: { id: applicationId },
      include: { job: true }
    });

    if (!application || application.job.employerId !== session.user.id) {
      return { success: false, error: "Application not found or unauthorized" };
    }

    await db.application.update({
      where: { id: applicationId },
      data: { status: status as any }
    });

    revalidatePath(`/dashboard/employer/jobs/${application.jobId}/applicants`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update status:", error);
    return { success: false, error: "Failed to update status" };
  }
}
