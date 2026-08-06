import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getVerificationStatus } from "@/actions/verification";
import { Shield, ShieldAlert, ShieldCheck, Upload } from "lucide-react";
import { VerificationForm } from "./verification-form";
import { PhoneVerificationForm } from "./phone-verification-form";
import { db } from "@/lib/db";

export default async function TalentVerificationPage() {
  const session = await auth();
  if (session?.user.role !== "WORKER") redirect("/dashboard");

  const verification = await getVerificationStatus();
  const status = verification?.status || "NOT_STARTED";
  
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { phone: true, phoneVerified: true }
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Identity Verification</h1>
        <p className="text-brand-navy/60 mt-1">Verify your identity to get the verified badge and stand out to top agencies.</p>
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
                  <h3 className="text-xl font-bold text-brand-navy mb-2">Get Verified on OnlyVAs</h3>
                  <p className="text-brand-navy/70 mb-6">
                    Employers are 4x more likely to hire workers who have completed identity verification. 
                    Upload a valid government ID (Passport, Driver's License, or National ID) to begin the process.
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
                  We have received your document. Our team is currently reviewing your identity. This usually takes 1-2 business days.
                </p>
              </div>
            )}

            {status === "VERIFIED" && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <ShieldCheck className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-brand-navy mb-2">You are Verified!</h3>
                <p className="text-brand-navy/60 max-w-sm mx-auto">
                  Your identity has been verified. You now have the verified badge on your profile and applications.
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
                  We could not verify your identity with the provided document. Please try again with a clearer photo or a different ID type.
                </p>
                <VerificationForm />
              </div>
            )}
          </div>

          <PhoneVerificationForm 
            isVerified={!!user?.phoneVerified} 
            initialPhone={user?.phone || null} 
          />
        </div>

        <div>
          <div className="bg-slate-50 rounded-2xl p-6 border border-brand-navy/5">
            <h3 className="font-bold text-brand-navy mb-4">Why verify?</h3>
            <ul className="space-y-4 text-sm text-brand-navy/70">
              <li className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-cyan shrink-0" />
                <span>Build trust with top-tier agencies and creators.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-cyan shrink-0" />
                <span>Get prioritized in the employer applicant tracking system.</span>
              </li>
              <li className="flex gap-3">
                <ShieldCheck className="w-5 h-5 text-brand-cyan shrink-0" />
                <span>Unlock access to premium job tiers and higher pay rates.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
