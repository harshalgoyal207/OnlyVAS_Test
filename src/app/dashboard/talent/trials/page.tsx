import { auth } from "@/lib/auth";
import { getTrials } from "@/actions/trials";
import { redirect } from "next/navigation";
import { TrialManager } from "@/components/trial-manager";

export default async function WorkerTrialsPage() {
  const session = await auth();
  if (session?.user.role !== "WORKER") redirect("/dashboard");

  const trials = await getTrials();

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">My Trial Shifts</h1>
        <p className="text-brand-navy/60 mt-1">Accept invitations and check in/out of your active trials.</p>
      </div>

      <TrialManager trials={trials} isEmployer={false} />
    </div>
  );
}
