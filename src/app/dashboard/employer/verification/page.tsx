import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getVerificationStatus } from "@/actions/verification";
import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";
import { VerificationForm } from "../../talent/verification/verification-form";

export default async function EmployerVerificationPage() {
  const session = await auth();
  if (session?.user.role !== "EMPLOYER") redirect("/dashboard");

  const verification = await getVerificationStatus();
  const status = verification?.status || "NOT_STARTED";

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Business Verification</h1>
        <p className="text-brand-navy/60 mt-1">Verify your agency to get the verified badge and build trust with top talent.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl p-8 border border-brand-navy/10 shadow-sm">
            {status === "NOT_STARTED" && (
              <div className="space-y-6">
                <div className="w-16 h-16 bg-brand-cyan/10 rounded-full flex items-center justify-center">
                  <Shield className="w-8 h-8 text-brand-cyan" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-brand-navy mb-2">Get Verified as an Agency</h3>
                  <p className="text-brand-navy/70 mb-6">
                    Top workers prefer applying to verified agencies. Upload your Certificate of Incorporation or Business License to verify your business identity.
                  </p>
                  <VerificationForm />
                </div>
              </div>
            )}

            {status === "PENDING" && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldAlert className="w-10 h-10 text-amber-600" />
                </div>
                <h3 className="text-2xl font-bold text-brand-navy mb-2">Verification Pending</h3>
                <p className="text-brand-navy/60 max-w-sm mx-auto">
                  We have received your business document. Our team is currently reviewing your agency. This usually takes 1-2 business days.
                </p>
              </div>
            )}

            {status === "VERIFIED" && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-brand-navy mb-2">Your Agency is Verified!</h3>
                <p className="text-brand-navy/60 max-w-sm mx-auto">
                  Your business has been verified. The verified badge will now appear on all your job postings and company profile.
                </p>
              </div>
            )}

            {status === "FAILED" && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldAlert className="w-10 h-10 text-red-600" />
                </div>
                <h3 className="text-2xl font-bold text-brand-navy mb-2">Verification Failed</h3>
                <p className="text-brand-navy/60 max-w-sm mx-auto mb-6">
                  We could not verify your business with the provided document. Please try again with a clearer document.
                </p>
                <VerificationForm />
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="bg-slate-50 rounded-2xl p-6 border border-brand-navy/5">
            <h3 className="font-bold text-brand-navy mb-4">Benefits of Verification</h3>
            <ul className="space-y-4 text-sm text-brand-navy/70">
              <li className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-cyan shrink-0" />
                <span>Receive up to 5x more applications from top-tier workers.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-cyan shrink-0" />
                <span>Gain access to advanced talent search filters.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-cyan shrink-0" />
                <span>Unlock the ability to process payments directly on the platform.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
