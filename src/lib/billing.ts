import { prisma } from "./prisma";

export async function hasActivePlan(agencyId: string, feature: string): Promise<boolean> {
  const subscription = await prisma.subscription.findUnique({
    where: { agencyId },
    include: { plan: true }
  });

  if (!subscription) return false;

  // If status is Active or Trialing, it's valid as long as period hasn't ended.
  // If status is Canceled, they keep access until currentPeriodEnd.
  // If status is PastDue, we block access.
  if (subscription.status === "PastDue") return false;

  const now = new Date();
  if (subscription.currentPeriodEnd < now) return false;

  if (subscription.status !== "Active" && subscription.status !== "Trialing" && subscription.status !== "Canceled") {
    return false;
  }

  // Check if feature is in the plan's features JSON array
  const features = subscription.plan.features as string[];
  if (Array.isArray(features) && features.includes(feature)) {
    return true;
  }

  return false;
}
