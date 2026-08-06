"use client";

import { useState } from "react";
import { joinWaitlist } from "@/actions/waitlist";
import { Loader2, ArrowRight, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import MagneticButton from "@/components/magnetic-button";
import { motion } from "framer-motion";

export function WaitlistClient() {
  const [type, setType] = useState<"WORKER" | "EMPLOYER">("WORKER");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    formData.append("type", type);
    
    const res = await joinWaitlist(formData);
    setIsLoading(false);
    if (res.success) {
      router.push("/thank-you");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-24 pb-12 px-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full bg-mesh-bg opacity-20 pointer-events-none z-[0]" />
      
      <div className="relative z-10 w-full max-w-2xl bg-white/80 backdrop-blur-2xl rounded-[3rem] p-8 md:p-14 shadow-2xl border border-white">
          <>
            <div className="text-center mb-10">
              <span className="inline-block px-4 py-1.5 bg-brand-cyan/10 text-brand-cyan font-bold text-sm rounded-full tracking-wide uppercase mb-6 border border-brand-cyan/20">Coming Soon</span>
              <h1 className="text-4xl md:text-5xl font-extrabold text-brand-navy mb-4 tracking-tight">The Future of Remote Hiring</h1>
              <p className="text-brand-navy/60 text-lg">Join the exclusive waitlist to get early access to the OnlyVAs platform.</p>
            </div>

            <div className="flex bg-slate-100 p-1 rounded-2xl mb-8">
              <button 
                onClick={() => setType("WORKER")}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${type === "WORKER" ? "bg-white text-brand-navy shadow-sm" : "text-brand-navy/50 hover:text-brand-navy/80"}`}
              >
                I'm looking for jobs
              </button>
              <button 
                onClick={() => setType("EMPLOYER")}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-sm transition-all ${type === "EMPLOYER" ? "bg-brand-navy text-white shadow-sm" : "text-brand-navy/50 hover:text-brand-navy/80"}`}
              >
                I want to hire
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-brand-navy mb-1.5">Full Name</label>
                  <input required name="name" type="text" className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-cyan/50 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-brand-navy mb-1.5">Email Address</label>
                  <input required name="email" type="email" className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-cyan/50 outline-none" />
                </div>
              </div>

              {type === "WORKER" ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-brand-navy mb-1.5">WhatsApp Number</label>
                      <input name="whatsapp" type="tel" className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-cyan/50 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-brand-navy mb-1.5">Desired Role</label>
                      <select name="role" className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-cyan/50 outline-none">
                        <option>Chatter</option>
                        <option>Virtual Assistant</option>
                        <option>Video Editor</option>
                        <option>Team Manager</option>
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-brand-navy mb-1.5">Agency Name</label>
                      <input required name="agencyName" type="text" className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-cyan/50 outline-none" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-brand-navy mb-1.5">Hiring Needs</label>
                      <select name="hiringNeeds" className="w-full bg-white border border-brand-navy/10 rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-cyan/50 outline-none">
                        <option>1-5 people</option>
                        <option>5-20 people</option>
                        <option>20+ people</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="pt-6">
                <MagneticButton className="w-full">
                  <button disabled={isLoading} type="submit" className="w-full bg-brand-cyan text-brand-navy h-14 rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-brand-cyan/90 transition-colors shadow-lg disabled:opacity-70">
                    {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                    Join Waitlist <ArrowRight className="w-5 h-5" />
                  </button>
                </MagneticButton>
              </div>
            </form>
            
            <div className="mt-8 text-center border-t border-brand-navy/5 pt-6">
              <p className="text-brand-navy/50 text-sm">Already an Admin? <Link href="/login" className="font-bold text-brand-cyan hover:underline">Log in</Link></p>
            </div>
          </>
      </div>
    </div>
  );
}
