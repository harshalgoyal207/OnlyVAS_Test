"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, CheckCircle, ShieldAlert } from "lucide-react";
import { resetPassword } from "@/actions/password-reset";
import { useSearchParams, useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const email = searchParams.get("email");
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  if (!email || !token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="bg-white p-8 rounded-3xl text-center max-w-md shadow-lg">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-brand-navy mb-2">Invalid Reset Link</h2>
          <p className="text-brand-navy/60 mb-6">This password reset link is invalid or missing required parameters.</p>
          <Link href="/forgot-password" className="text-brand-cyan hover:underline font-bold">Request a new link</Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setIsLoading(true);
    setError("");
    
    const formData = new FormData();
    formData.append("email", email);
    formData.append("token", token);
    formData.append("password", password);

    const result = await resetPassword(formData);
    setIsLoading(false);

    if (result.success) {
      setIsSuccess(true);
      setTimeout(() => {
        router.push("/login");
      }, 3000);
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
          <h1 className="text-2xl font-semibold text-brand-navy">Create New Password</h1>
          <p className="text-brand-navy/60 text-sm mt-2">Enter a new secure password for {email}</p>
        </div>

        {isSuccess ? (
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-brand-navy mb-2">Password Reset Successful</h2>
            <p className="text-brand-navy/60 mb-6">
              Your password has been changed successfully. Redirecting you to login...
            </p>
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
                <label className="text-xs font-medium text-brand-navy/60 mb-1 block uppercase tracking-wider">New Password</label>
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all placeholder:text-brand-navy/30"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-brand-navy/60 mb-1 block uppercase tracking-wider">Confirm New Password</label>
                <input 
                  type="password" 
                  required
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all placeholder:text-brand-navy/30"
                />
              </div>
              
              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full relative px-6 py-4 mt-2 text-white rounded-xl group overflow-hidden bg-brand-navy hover:bg-brand-navy/90 transition-colors disabled:opacity-70"
              >
                <span className="relative z-10 flex items-center justify-center gap-2 font-semibold">
                  {isLoading ? "Resetting..." : "Reset Password"}
                  {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                </span>
              </button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
