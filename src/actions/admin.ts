"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function getAdminStats() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return null;

  const [totalUsers, totalJobs, pendingVerifications] = await Promise.all([
    db.user.count(),
    db.job.count(),
    db.verification.count({ where: { status: "PENDING" } })
  ]);

  return { totalUsers, totalJobs, pendingVerifications };
}

export async function getPendingVerifications() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return [];

  return await db.verification.findMany({
    where: { status: "PENDING" },
    include: {
      user: {
        select: { id: true, name: true, email: true, role: true }
      }
    }
  });
}

export async function processVerification(verificationId: string, status: "VERIFIED" | "FAILED", notes?: string) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return { success: false, error: "Unauthorized" };

  try {
    await db.verification.update({
      where: { id: verificationId },
      data: { status, notes }
    });

    revalidatePath("/dashboard/admin");
    return { success: true };
  } catch (error) {
    console.error("Verification processing error:", error);
    return { success: false, error: "Failed to process verification" };
  }
}

// PHASE 9 ADMIN EXTENSIONS

export async function suspendUser(userId: string) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") throw new Error("Unauthorized");
  
  await db.user.update({
    where: { id: userId },
    data: { role: "SUSPENDED" }
  });

  await db.auditLog.create({
    data: {
      adminId: session.user.id,
      action: "SUSPEND_USER",
      targetId: userId,
    }
  });

  revalidatePath("/dashboard/admin/users");
}

export async function exportUsersCsv() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") throw new Error("Unauthorized");

  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    }
  });

  const earlyWorkers = await db.earlyAccessWorker.findMany();
  const earlyEmployers = await db.earlyAccessEmployer.findMany();

  let csvContent = "ID,Name,Email,Role,DateJoined\n";
  
  users.forEach(u => {
    csvContent += `"${u.id}","${u.name || ''}","${u.email}","${u.role}","${u.createdAt.toISOString()}"\n`;
  });

  earlyWorkers.forEach(w => {
    csvContent += `"${w.id}","${w.name}","${w.email}","EARLY_WORKER","${w.createdAt.toISOString()}"\n`;
  });

  earlyEmployers.forEach(e => {
    csvContent += `"${e.id}","${e.agencyName} (${e.fullName})","${e.workEmail}","EARLY_EMPLOYER","${e.createdAt.toISOString()}"\n`;
  });

  return csvContent;
}

export async function getEarlyAccessWorkers() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return [];
  return await db.earlyAccessWorker.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function getEarlyAccessEmployers() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") return [];
  return await db.earlyAccessEmployer.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function deleteJobAsAdmin(jobId: string) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") throw new Error("Unauthorized");
  
  await db.job.delete({
    where: { id: jobId }
  });

  await db.auditLog.create({
    data: {
      adminId: session.user.id,
      action: "DELETE_JOB",
      targetId: jobId,
    }
  });

  revalidatePath("/dashboard/admin/jobs");
}

export async function resolveReport(reportId: string, status: "RESOLVED" | "DISMISSED") {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") throw new Error("Unauthorized");
  
  await db.report.update({
    where: { id: reportId },
    data: { status }
  });

  await db.auditLog.create({
    data: {
      adminId: session.user.id,
      action: status === "RESOLVED" ? "RESOLVE_REPORT" : "DISMISS_REPORT",
      targetId: reportId,
    }
  });

  revalidatePath("/dashboard/admin/reports");
}

export async function generateTrackingCode(userId: string) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") throw new Error("Unauthorized");
  
  // Simple random 8-char tracking code
  const code = Math.random().toString(36).substring(2, 10).toUpperCase();

  await db.user.update({
    where: { id: userId },
    data: { trackingCode: code }
  });

  revalidatePath("/dashboard/admin/referrals");
  return { success: true, trackingCode: code };
}
