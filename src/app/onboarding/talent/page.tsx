"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowRight, ArrowLeft, Upload, Link as LinkIcon, CheckCircle2 } from "lucide-react";
import Link from "next/link";

export default function TalentOnboarding() {
  const [step, setStep] = useState(1);

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-mesh opacity-30 z-0" />
      
      {/* Top Nav */}
      <header className="w-full p-6 relative z-10 flex justify-between items-center max-w-5xl mx-auto">
        <div className="text-xl font-bold">OnlyVAs</div>
        <div className="text-sm font-medium text-muted-foreground">Step {step} of 3</div>
      </header>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-white/5 relative z-10 max-w-5xl mx-auto rounded-full overflow-hidden">
        <motion.div 
          className="h-full bg-gradient-to-r from-primary to-accent"
          initial={{ width: "33%" }}
          animate={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      <main className="flex-1 flex items-center justify-center p-6 relative z-10">
        <motion.div 
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="w-full max-w-2xl glass p-10 rounded-3xl border border-white/10"
        >
          {step === 1 && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-foreground">Tell us about your expertise</h1>
              <p className="text-muted-foreground">Select the primary roles you excel at. This helps our AI match you with the right creators.</p>
              
              <div className="grid grid-cols-2 gap-4">
                {['Video Editing', 'Thumbnail Design', 'Channel Management', 'Script Writing', 'Short-form Content', 'Animation'].map((role) => (
                  <button key={role} className="p-4 rounded-xl border border-white/10 hover:border-primary/50 text-left transition-colors bg-white/5 hover:bg-primary/5 flex items-center justify-between group">
                    <span className="font-medium text-foreground">{role}</span>
                    <div className="w-5 h-5 rounded-full border border-white/20 group-hover:border-primary flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-primary opacity-0 transition-opacity" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h1 className="text-3xl font-bold text-foreground">Build your portfolio</h1>
              <p className="text-muted-foreground">Upload your best work or link your existing portfolios.</p>
              
              <div className="p-8 border-2 border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-muted-foreground mb-3" />
                <div className="font-medium text-foreground mb-1">Click to upload or drag and drop</div>
                <div className="text-sm text-muted-foreground">MP4, PNG, JPG up to 50MB</div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex-1 h-px bg-border" />
                <span className="text-sm text-muted-foreground">or add links</span>
                <div className="flex-1 h-px bg-border" />
              </div>

              <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-3">
                <LinkIcon className="w-5 h-5 text-muted-foreground mr-3" />
                <input type="text" placeholder="https://youtube.com/playlist..." className="bg-transparent border-none outline-none w-full text-foreground" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 text-center py-8">
              <div className="w-20 h-20 bg-success/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-success" />
              </div>
              <h1 className="text-3xl font-bold text-foreground">Profile Complete!</h1>
              <p className="text-muted-foreground max-w-md mx-auto">
                Your portfolio is now live on OnlyVAs. We're setting up your personalized dashboard.
              </p>
            </div>
          )}

          <div className="mt-10 flex items-center justify-between pt-6 border-t border-border">
            {step > 1 && step < 3 ? (
              <button onClick={() => setStep(s => s - 1)} className="px-6 py-3 rounded-full hover:bg-white/5 text-foreground transition-colors flex items-center gap-2">
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : <div />}
            
            {step < 3 ? (
              <button onClick={() => setStep(s => s + 1)} className="px-8 py-3 rounded-full bg-primary text-white font-medium flex items-center gap-2 hover:bg-primary/90 transition-colors">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link href="/dashboard/talent" className="w-full">
                <button className="w-full px-8 py-4 rounded-xl bg-gradient-to-r from-primary to-accent text-white font-bold text-lg hover:opacity-90 transition-opacity">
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
