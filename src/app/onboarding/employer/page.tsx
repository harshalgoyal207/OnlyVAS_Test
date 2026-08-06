"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, ArrowLeft, Building2, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function EmployerOnboarding() {
  const [step, setStep] = useState(1);

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-mesh opacity-30 z-0" />
      
      <header className="w-full p-6 relative z-10 flex justify-between items-center max-w-5xl mx-auto">
        <div className="text-xl font-bold">OnlyVAs</div>
        <div className="text-sm font-medium text-muted-foreground">Step {step} of 2</div>
      </header>

      <div className="w-full h-1 bg-white/5 relative z-10 max-w-5xl mx-auto rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-accent to-primary"
          initial={{ width: "50%" }}
          animate={{ width: `${(step / 2) * 100}%` }}
        />
      </div>

      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="w-full max-w-2xl glass p-10 rounded-3xl border border-white/10 shadow-2xl"
        >
          {step === 1 && (
            <div className="space-y-6">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-6">
                <Building2 className="w-6 h-6 text-accent" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">Set up your company profile</h1>
              <p className="text-muted-foreground">Tell top talent who you are and what you're building.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block uppercase tracking-wider">Company / Creator Name</label>
                  <input type="text" placeholder="e.g. MrBeast, Night Media" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-accent/50 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block uppercase tracking-wider">Website / Channel URL</label>
                  <input type="url" placeholder="https://youtube.com/..." className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-accent/50 outline-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1 block uppercase tracking-wider">Company Size</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-foreground focus:ring-2 focus:ring-accent/50 outline-none appearance-none">
                    <option className="bg-dark text-foreground">1-10 employees</option>
                    <option className="bg-dark text-foreground">11-50 employees</option>
                    <option className="bg-dark text-foreground">50+ employees</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 text-center py-8">
              <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">Ready to hire!</h1>
              <p className="text-muted-foreground max-w-md mx-auto">
                Your employer profile is set up. Let's head to your dashboard where you can post your first premium job.
              </p>
            </div>
          )}

          <div className="mt-10 flex items-center justify-between pt-6 border-t border-border">
            {step === 2 ? (
              <button onClick={() => setStep(1)} className="px-6 py-3 rounded-full hover:bg-white/5 text-foreground transition-colors flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}
            
            {step === 1 ? (
              <button onClick={() => setStep(2)} className="px-8 py-3 rounded-full bg-accent text-dark font-bold flex items-center gap-2 hover:bg-accent/90 transition-colors">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link href="/dashboard/employer" className="w-full">
                <button className="w-full px-8 py-4 rounded-xl bg-gradient-to-r from-accent to-primary text-white font-bold text-lg hover:opacity-90 transition-opacity">
                  Go to Dashboard
                </button>
              </Link>
            )}
          </div>
        </motion.div>
      </main>
    </div>
  );
}
