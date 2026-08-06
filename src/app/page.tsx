import { getFeatureFlag } from "@/lib/featureFlags";
import { HomeClient } from "./home-client";
import PreLaunchLanding from "@/components/PreLaunchLanding";

export default async function HomePage() {
  const isPreLaunch = await getFeatureFlag("PRE_LAUNCH_MODE");

  if (isPreLaunch) {
    return <PreLaunchLanding />;
  }

  return <HomeClient />;
}
