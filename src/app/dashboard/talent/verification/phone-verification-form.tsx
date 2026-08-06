"use client";

import { useState } from "react";
import { sendPhoneOtp, verifyPhoneOtp } from "@/actions/phone-verification";
import { Loader2, Phone, CheckCircle2 } from "lucide-react";

export function PhoneVerificationForm({ isVerified, initialPhone }: { isVerified: boolean, initialPhone: string | null }) {
  const [phone, setPhone] = useState(initialPhone || "");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"IDLE" | "OTP_SENT">(isVerified ? "IDLE" : "IDLE");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  if (isVerified) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <h4 className="font-bold text-green-900">Phone Verified</h4>
            <p className="text-sm text-green-700">{initialPhone}</p>
          </div>
        </div>
      </div>
    );
  }

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    const formData = new FormData();
    formData.append("phone", phone);
    
    const result = await sendPhoneOtp(formData);
    setIsLoading(false);

    if (result.success) {
      setStep("OTP_SENT");
    } else {
      setError(result.error || "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    const formData = new FormData();
    formData.append("phone", phone);
    formData.append("code", code);
    
    const result = await verifyPhoneOtp(formData);
    setIsLoading(false);

    if (result.success) {
      window.location.reload();
    } else {
      setError(result.error || "Failed to verify code");
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-brand-navy/10 mt-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-brand-cyan/10 rounded-full flex items-center justify-center">
          <Phone className="w-5 h-5 text-brand-cyan" />
        </div>
        <div>
          <h3 className="font-bold text-brand-navy">Phone Verification</h3>
          <p className="text-xs text-brand-navy/60">Required for 2FA and emergency contact</p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm font-semibold border border-red-100">
          {error}
        </div>
      )}

      {step === "IDLE" ? (
        <form onSubmit={handleSendOtp} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-brand-navy/60 mb-1 block">Phone Number</label>
            <input 
              type="tel" 
              required
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+1234567890"
              className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20"
            />
          </div>
          <button 
            type="submit"
            disabled={isLoading || !phone}
            className="w-full bg-brand-navy text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-navy/90 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Send Verification Code
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-brand-navy/60 mb-1 block">Enter 6-digit Code</label>
            <input 
              type="text" 
              required
              maxLength={6}
              value={code}
              onChange={e => setCode(e.target.value)}
              placeholder="000000"
              className="w-full text-center tracking-widest font-mono text-xl bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20"
            />
          </div>
          <button 
            type="submit"
            disabled={isLoading || code.length !== 6}
            className="w-full bg-brand-cyan text-brand-navy px-6 py-3 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Verify Code
          </button>
          <button 
            type="button"
            onClick={() => setStep("IDLE")}
            className="w-full text-xs text-brand-navy/60 hover:text-brand-navy transition-colors mt-2"
          >
            Change Phone Number
          </button>
        </form>
      )}
    </div>
  );
}
