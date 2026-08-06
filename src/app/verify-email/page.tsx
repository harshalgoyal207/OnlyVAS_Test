"use client";

import { useState, useRef, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { verifyEmailOtp } from "@/actions/verify";
import Link from "next/link";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";
  
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) {
      router.push("/register");
    }
  }, [email, router]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent pasting multiple chars here
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      // Auto-focus previous input on backspace
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6).replace(/\D/g, "");
    if (pastedData) {
      const newOtp = [...otp];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);
      // Focus the next empty input or the last one
      const focusIndex = pastedData.length < 6 ? pastedData.length : 5;
      inputRefs.current[focusIndex]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) {
      setError("Please enter the 6-digit code");
      return;
    }

    setIsLoading(true);
    setError("");

    const result = await verifyEmailOtp(email, code);

    if (result.success) {
      // Send them to login page where they can now successfully authenticate
      router.push("/login?verified=true");
    } else {
      setError(result.error || "Verification failed");
      setIsLoading(false);
    }
  };

  if (!email) return null;

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50 py-20 px-6">
      <div className="absolute inset-0 bg-mesh-bg opacity-30 z-0" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10 bg-white/80 backdrop-blur-xl p-8 md:p-10 rounded-[32px] border border-white/60 shadow-2xl"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-brand-cyan/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <ShieldCheck className="w-8 h-8 text-brand-cyan" />
          </div>
          <h1 className="text-3xl font-semibold text-brand-navy mb-2">Verify your email</h1>
          <p className="text-brand-navy/60 text-sm">
            We've sent a 6-digit code to<br/>
            <span className="font-bold text-brand-navy">{email}</span>
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-100 text-red-600 rounded-xl text-sm font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="flex justify-between gap-2 mb-8">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => { inputRefs.current[index] = el; }}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl font-bold bg-slate-50 border border-brand-navy/10 rounded-xl text-brand-navy focus:ring-2 focus:ring-brand-cyan/20 focus:border-brand-cyan outline-none transition-all"
              />
            ))}
          </div>

          <button 
            type="submit" 
            disabled={isLoading || otp.join("").length !== 6} 
            className="w-full relative px-6 py-4 text-white rounded-xl group overflow-hidden transition-all bg-brand-navy hover:bg-brand-navy/90 disabled:opacity-50 disabled:pointer-events-none"
          >
            <span className="relative z-10 flex items-center justify-center gap-2 font-semibold">
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  Verify Email
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </span>
          </button>
        </form>

        <p className="text-center text-sm text-brand-navy/60 mt-8">
          Didn't receive the code? <br/>
          <Link href="/register" className="text-brand-cyan hover:underline font-bold mt-1 inline-block">Try another email</Link>
        </p>
      </motion.div>
    </div>
  );
}
