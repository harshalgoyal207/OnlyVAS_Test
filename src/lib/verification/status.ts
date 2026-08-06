import { prisma } from "@/lib/prisma";

/**
 * Checks if a subject (Worker or Agency) is currently verified.
 * To be considered verified, the latest verification attempt must be VERIFIED
 * and it must not be expired.
 */
export async function isVerified(subjectType: "WORKER" | "AGENCY", subjectId: string): Promise<boolean> {
  try {
    const latestVerification = await prisma.verification.findFirst({
      where: {
        subjectType,
        subjectId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!latestVerification) {
      return false;
    }

    if (latestVerification.status !== "VERIFIED") {
      return false;
    }

    // Check expiration
    if (latestVerification.expiresAt && latestVerification.expiresAt < new Date()) {
      return false;
    }

    return true;
  } catch (error) {
    console.error(`[isVerified] Error checking status for ${subjectType} ${subjectId}:`, error);
    return false;
  }
}
