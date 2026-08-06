"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, CheckCircle, ArrowLeft } from "lucide-react";
import { requestPasswordReset } from "@/actions/password-reset";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    const formData = new FormData();
    formData.append("email", email);

    const result = await requestPasswordReset(formData);
    setIsLoading(false);

    if (result.success) {
      setIsSuccess(true);
    } else {
      setError(result.error || "An error occurred");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-slate-50">
      <div className="absolute inset-0 bg-mesh-bg opacity-30 z-0" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md relative z-10 bg-white/80 backdrop-blur-xl p-8 md:p-10 rounded-[32px] border border-white/60 shadow-2xl"
      >
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold tracking-tighter text-brand-navy block mb-2">OnlyVAs</Link>
          <h1 className="text-2xl font-semibold text-brand-navy">Reset Password</h1>
          <p className="text-brand-navy/60 text-sm mt-2">Enter your email and we'll send you a reset link</p>
        </div>

        {isSuccess ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-brand-navy mb-2">Check your email</h2>
            <p className="text-brand-navy/60 mb-6">
              We've sent a password reset link to <strong>{email}</strong>.
            </p>
            <Link 
              href="/login"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-brand-navy bg-brand-navy/5 hover:bg-brand-navy/10 font-semibold rounded-xl transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-600 rounded-xl text-sm font-semibold text-center">
                {error}
              </div>
            )}

            <form className="space-y-4 mb-6" onSubmit={handleSubmit}>
              <div>
                <label className="text-xs font-medium text-brand-navy/60 mb-1 block uppercase tracking-wider">Email Address</label>
                <input 
                  type="email" 
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all placeholder:text-brand-navy/30"
                />
              </div>
              
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full relative px-6 py-4 mt-2 text-white rounded-xl group overflow-hidden bg-brand-navy hover:bg-brand-navy/90 transition-colors disabled:opacity-70"
              >
                <span className="relative z-10 flex items-center justify-center gap-2 font-semibold">
                  {isLoading ? "Sending Link..." : "Send Reset Link"}
                  {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                </span>
              </button>
            </form>

            <p className="text-center text-sm text-brand-navy/60">
              Remembered your password? <Link href="/login" className="text-brand-cyan hover:underline font-bold">Sign in</Link>
            </p>
          </>
        )}
      </motion.div>
    </div>
  );
}
