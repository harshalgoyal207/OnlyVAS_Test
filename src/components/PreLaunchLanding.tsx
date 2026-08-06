"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const workerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  whatsapp: z.string().optional(),
  country: z.string().optional(),
  role: z.string().optional(),
  experience: z.string().optional(),
});

const employerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Invalid email address"),
  agencyName: z.string().optional(),
  website: z.string().optional(),
  hiringNeeds: z.string().optional(),
  teamSize: z.string().optional(),
});

export default function PreLaunchLanding() {
  const [activeTab, setActiveTab] = useState<"worker" | "employer">("worker");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const workerForm = useForm<z.infer<typeof workerSchema>>({
    resolver: zodResolver(workerSchema)
  });

  const employerForm = useForm<z.infer<typeof employerSchema>>({
    resolver: zodResolver(employerSchema)
  });

  const onWorkerSubmit = async (data: z.infer<typeof workerSchema>) => {
    setStatus("submitting");
    try {
      const res = await fetch("/api/leads/worker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to submit");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage("Something went wrong. Please try again.");
    }
  };

  const onEmployerSubmit = async (data: z.infer<typeof employerSchema>) => {
    setStatus("submitting");
    try {
      const res = await fetch("/api/leads/employer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("Failed to submit");
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage("Something went wrong. Please try again.");
    }
  };

  if (status === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="bg-white p-12 rounded-3xl shadow-xl text-center max-w-lg border border-black/5">
          <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
            ✓
          </div>
          <h2 className="text-3xl font-bold text-brand-navy mb-4">You're on the list!</h2>
          <p className="text-brand-navy/70 mb-8">
            Thanks for your interest in ONLYVAs. We'll be in touch as soon as we launch. Keep an eye on your inbox!
          </p>
          <button 
            onClick={() => {
              setStatus("idle");
              workerForm.reset();
              employerForm.reset();
            }}
            className="text-brand-cyan font-bold hover:underline"
          >
            Submit another response
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-20 px-6">
      <div className="max-w-3xl w-full space-y-12">
        
        <div className="text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-black text-brand-navy tracking-tight">
            ONLYVAs is <span className="text-brand-cyan">launching soon.</span>
          </h1>
          <p className="text-xl text-brand-navy/60 max-w-2xl mx-auto">
            The premier platform connecting elite Virtual Assistants with top-tier agencies. Join the waitlist to get early access.
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-black/5 overflow-hidden">
          <div className="flex border-b border-black/5">
            <button 
              className={`flex-1 py-4 text-center font-bold text-lg transition-colors ${activeTab === 'worker' ? 'bg-brand-cyan text-white' : 'bg-slate-50 text-brand-navy/60 hover:bg-slate-100'}`}
              onClick={() => setActiveTab('worker')}
            >
              I am a VA
            </button>
            <button 
              className={`flex-1 py-4 text-center font-bold text-lg transition-colors ${activeTab === 'employer' ? 'bg-brand-cyan text-white' : 'bg-slate-50 text-brand-navy/60 hover:bg-slate-100'}`}
              onClick={() => setActiveTab('employer')}
            >
              I am an Employer
            </button>
          </div>

          <div className="p-8 md:p-12">
            {status === "error" && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 font-medium text-sm">
                {errorMessage}
              </div>
            )}

            {activeTab === 'worker' && (
              <form onSubmit={workerForm.handleSubmit(onWorkerSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Name *</label>
                    <input {...workerForm.register("name")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                    {workerForm.formState.errors.name && <p className="text-red-500 text-xs mt-1">{workerForm.formState.errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Email *</label>
                    <input type="email" {...workerForm.register("email")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                    {workerForm.formState.errors.email && <p className="text-red-500 text-xs mt-1">{workerForm.formState.errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">WhatsApp</label>
                    <input {...workerForm.register("whatsapp")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Country</label>
                    <input {...workerForm.register("country")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Desired Role</label>
                    <input {...workerForm.register("role")} placeholder="e.g. Video Editor, Admin" className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Experience Level</label>
                    <select {...workerForm.register("experience")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50">
                      <option value="">Select...</option>
                      <option value="Beginner">Beginner (0-1 years)</option>
                      <option value="Intermediate">Intermediate (1-3 years)</option>
                      <option value="Expert">Expert (3+ years)</option>
                    </select>
                  </div>
                </div>
                <button 
                  disabled={status === "submitting"}
                  className="w-full bg-brand-cyan hover:bg-brand-cyan/90 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 mt-4"
                >
                  {status === "submitting" ? "Joining Waitlist..." : "Join the VA Waitlist"}
                </button>
              </form>
            )}

            {activeTab === 'employer' && (
              <form onSubmit={employerForm.handleSubmit(onEmployerSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Name *</label>
                    <input {...employerForm.register("name")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                    {employerForm.formState.errors.name && <p className="text-red-500 text-xs mt-1">{employerForm.formState.errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Email *</label>
                    <input type="email" {...employerForm.register("email")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                    {employerForm.formState.errors.email && <p className="text-red-500 text-xs mt-1">{employerForm.formState.errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Agency Name</label>
                    <input {...employerForm.register("agencyName")} className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-brand-navy mb-2">Website</label>
                    <input {...employerForm.register("website")} placeholder="https://" className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-brand-navy mb-2">What roles are you looking to hire?</label>
                    <input {...employerForm.register("hiringNeeds")} placeholder="e.g. 2x Video Editors, 1x Social Media Manager" className="w-full bg-slate-50 border border-black/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-cyan/50" />
                  </div>
                </div>
                <button 
                  disabled={status === "submitting"}
                  className="w-full bg-brand-cyan hover:bg-brand-cyan/90 text-white font-bold py-4 rounded-xl transition-all disabled:opacity-50 mt-4"
                >
                  {status === "submitting" ? "Joining Waitlist..." : "Join the Employer Waitlist"}
                </button>
              </form>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
