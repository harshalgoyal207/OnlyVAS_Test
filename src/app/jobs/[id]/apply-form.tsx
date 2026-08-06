"use client";

import { useState } from "react";
import { submitApplication } from "@/actions/applications";
import { Loader2 } from "lucide-react";

export function ApplyForm({ jobId }: { jobId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await submitApplication(jobId, formData);

    if (result.success) {
      setSuccess(true);
    } else {
      setError(result.error || "Failed to apply");
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-green-50 text-green-800 p-6 rounded-2xl border border-green-200 text-center">
        <h3 className="font-bold text-lg mb-2">Application Submitted!</h3>
        <p className="text-sm">The employer has received your application and will contact you via your dashboard if you're a fit.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm font-semibold border border-red-100">
          {error}
        </div>
      )}
      
      <div>
        <label className="block text-sm font-bold text-brand-navy mb-2">Cover Letter (Optional)</label>
        <textarea 
          name="coverLetter"
          rows={4}
          placeholder="Why are you a good fit for this role?"
          className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:border-brand-cyan focus:ring-2 focus:ring-brand-cyan/20 transition-all resize-y"
        />
      </div>

      <button 
        type="submit" 
        disabled={isLoading}
        className="w-full bg-brand-cyan text-brand-navy px-8 py-4 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-70"
      >
        {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
        {isLoading ? 'Submitting...' : 'Apply for this Job'}
      </button>
    </form>
  );
}
