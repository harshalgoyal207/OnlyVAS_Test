import { prisma } from "./prisma";

export async function logAdminAction(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string,
  metadata?: any
) {
  try {
    await prisma.auditLog.create({
      data: {
        adminId,
        action,
        targetType,
        targetId,
        metadata: metadata ? JSON.stringify(metadata) : null,
      },
    });
  } catch (error) {
    console.error("Failed to log admin action:", error);
    // We intentionally don't throw here to avoid failing the main action 
    // if logging fails, but in a strict compliance environment, we might want to throw.
  }
}
