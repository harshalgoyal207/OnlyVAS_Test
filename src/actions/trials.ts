"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function requestTrial(jobId: string, workerId: string, date: Date, duration: number, payRate: number) {
  const session = await auth();
  if (!session || session.user.role !== "EMPLOYER") return { success: false, error: "Unauthorized" };

  try {
    const trial = await db.trialShift.create({
      data: {
        employerId: session.user.id,
        workerId,
        jobId,
        date,
        duration,
        payRate,
        status: "PENDING"
      }
    });

    await db.notification.create({
      data: {
        userId: workerId,
        title: "New Trial Shift Request",
        message: `${session.user.name || "An employer"} has requested a trial shift.`,
        link: "/dashboard/talent/trials"
      }
    });

    revalidatePath("/dashboard/employer/jobs/[id]/applicants");
    return { success: true };
  } catch (error) {
    console.error("Failed to request trial:", error);
    return { success: false, error: "Failed to request trial" };
  }
}

export async function updateTrialStatus(trialId: string, status: "ACCEPTED" | "CHECKED_IN" | "CHECKED_OUT" | "APPROVED" | "PAID") {
  const session = await auth();
  if (!session) return { success: false, error: "Unauthorized" };

  try {
    const data: any = { status };
    
    if (status === "CHECKED_IN") data.checkIn = new Date();
    if (status === "CHECKED_OUT") data.checkOut = new Date();

    const trial = await db.trialShift.update({
      where: { id: trialId },
      data
    });

    const notifyUserId = session.user.role === "EMPLOYER" ? trial.workerId : trial.employerId;
    const isEmployer = session.user.role === "EMPLOYER";
    
    let title = "Trial Shift Update";
    let message = `Your trial shift status was updated to ${status}.`;
    
    if (status === "ACCEPTED") message = "The worker has accepted your trial shift request!";
    if (status === "CHECKED_IN") message = "The worker has checked in for the trial shift.";
    if (status === "CHECKED_OUT") message = "The worker has checked out. Please review and approve.";
    if (status === "APPROVED") message = "The employer has approved your trial shift.";
    if (status === "PAID") message = "The employer has marked your trial shift as Paid.";

    await db.notification.create({
      data: {
        userId: notifyUserId,
        title,
        message,
        link: isEmployer ? "/dashboard/talent/trials" : "/dashboard/employer/trials"
      }
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Failed to update trial:", error);
    return { success: false, error: "Failed to update trial" };
  }
}

export async function getTrials() {
  const session = await auth();
  if (!session) return [];

  const isEmployer = session.user.role === "EMPLOYER";

  return await db.trialShift.findMany({
    where: isEmployer ? { employerId: session.user.id } : { workerId: session.user.id },
    include: {
      worker: { select: { name: true, email: true } },
      employer: { select: { name: true } },
      job: { select: { title: true } }
    },
    orderBy: { date: 'asc' }
  });
}
