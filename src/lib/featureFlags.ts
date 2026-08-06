import { prisma } from "./prisma";
import { unstable_cache } from "next/cache";

export async function getFeatureFlag(key: string): Promise<boolean> {
  // Use unstable_cache to cache the DB call. It will revalidate every 30 seconds.
  const fetchFlag = unstable_cache(
    async (flagKey: string) => {
      const flag = await prisma.featureFlag.findUnique({
        where: { key: flagKey }
      });
      return flag?.enabled ?? false;
    },
    [`feature-flag-${key}`],
    { revalidate: 30 } // 30 seconds TTL
  );

  try {
    return await fetchFlag(key);
  } catch (error) {
    console.error(`Failed to fetch feature flag ${key}:`, error);
    return false; // Default to false on error
  }
}
