"use client";

import { useState } from "react";
import { requestTrial } from "@/actions/trials";
import { Calendar, Loader2, X } from "lucide-react";

export function TrialButton({ jobId, workerId }: { jobId: string, workerId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState(4);
  const [payRate, setPayRate] = useState(15);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const result = await requestTrial(jobId, workerId, new Date(date), duration, payRate);
    
    setIsLoading(false);
    if (result.success) {
      setSuccess(true);
      setTimeout(() => setIsOpen(false), 2000);
    } else {
      alert(result.error);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center justify-center gap-1.5 flex-1 sm:flex-none bg-blue-100 text-blue-700 hover:bg-blue-200 border border-blue-200 px-4 py-2 rounded-lg font-semibold transition-colors text-sm"
      >
        <Calendar className="w-4 h-4" />
        Trial Shift
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200 text-left">
            <div className="flex justify-between items-center p-6 border-b border-brand-navy/10">
              <h2 className="text-xl font-bold text-brand-navy">Request Trial Shift</h2>
              <button onClick={() => setIsOpen(false)} className="text-brand-navy/40 hover:text-brand-navy transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {success ? (
                <div className="p-12 text-center text-green-600 font-bold text-lg">
                  Trial request sent!
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-semibold text-brand-navy mb-2">Shift Date</label>
                    <input 
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-cyan/50"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-brand-navy mb-2">Duration (Hours)</label>
                      <input 
                        type="number"
                        min={1}
                        max={12}
                        required
                        value={duration}
                        onChange={(e) => setDuration(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-cyan/50"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-brand-navy mb-2">Pay Rate ($/hr)</label>
                      <input 
                        type="number"
                        min={1}
                        required
                        value={payRate}
                        onChange={(e) => setPayRate(Number(e.target.value))}
                        className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-cyan/50"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-brand-navy/10 mt-6">
                    <button 
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="px-6 py-2.5 font-bold text-brand-navy/60 hover:text-brand-navy transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit"
                      disabled={isLoading}
                      className="bg-brand-cyan text-brand-navy px-8 py-2.5 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors shadow-sm disabled:opacity-70 flex justify-center items-center gap-2"
                    >
                      {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                      Send Request
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </>
  );
}
