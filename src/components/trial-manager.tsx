"use client";

import { updateTrialStatus } from "@/actions/trials";
import { useState } from "react";
import { Calendar, Clock, DollarSign, Loader2, User, CreditCard, CheckCircle } from "lucide-react";

export function TrialManager({ trials, isEmployer }: { trials: any[], isEmployer: boolean }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedTrialForPayment, setSelectedTrialForPayment] = useState<any>(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleStatusChange = async (trialId: string, status: "ACCEPTED" | "CHECKED_IN" | "CHECKED_OUT" | "APPROVED" | "PAID") => {
    setLoadingId(trialId);
    await updateTrialStatus(trialId, status);
    setLoadingId(null);
  };

  const handleOpenPayment = (trial: any) => {
    setSelectedTrialForPayment(trial);
    setPaymentSuccess(false);
    setPaymentModalOpen(true);
  };

  const processPayment = async () => {
    setPaymentProcessing(true);
    // Simulate Stripe API call
    await new Promise(r => setTimeout(r, 1500));
    await updateTrialStatus(selectedTrialForPayment.id, "PAID");
    setPaymentProcessing(false);
    setPaymentSuccess(true);
    setTimeout(() => {
      setPaymentModalOpen(false);
      setSelectedTrialForPayment(null);
    }, 2000);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case "PENDING": return "bg-slate-100 text-slate-700";
      case "ACCEPTED": return "bg-blue-100 text-blue-700";
      case "CHECKED_IN": return "bg-amber-100 text-amber-700";
      case "CHECKED_OUT": return "bg-purple-100 text-purple-700";
      case "APPROVED": return "bg-green-100 text-green-700";
      case "PAID": return "bg-emerald-100 text-emerald-700 border border-emerald-300";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  if (trials.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-brand-navy/10 p-12 text-center shadow-sm">
        <div className="w-16 h-16 bg-brand-cyan/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <Calendar className="w-8 h-8 text-brand-cyan" />
        </div>
        <h3 className="text-xl font-bold text-brand-navy mb-2">No Trial Shifts</h3>
        <p className="text-brand-navy/60 max-w-sm mx-auto">
          {isEmployer 
            ? "You haven't requested any trial shifts yet. Invite a worker to a trial from the applicant tracker."
            : "You don't have any trial shifts scheduled. When an employer invites you, it will appear here."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {trials.map((trial) => {
        const otherParty = isEmployer ? trial.worker.name : trial.employer.name;
        
        return (
          <div key={trial.id} className="bg-white rounded-2xl border border-brand-navy/10 p-6 shadow-sm hover:border-brand-navy/20 transition-colors">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
              
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-50 border border-brand-navy/10 flex items-center justify-center shrink-0">
                  <User className="w-6 h-6 text-brand-navy/40" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-lg font-bold text-brand-navy">{otherParty}</h3>
                    <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${getStatusColor(trial.status)}`}>
                      {trial.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-brand-navy/60">{trial.job.title}</p>
                  
                  <div className="flex flex-wrap gap-4 mt-4 text-sm font-medium text-brand-navy/70">
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-brand-navy/5">
                      <Calendar className="w-4 h-4 text-brand-cyan" />
                      {new Date(trial.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-brand-navy/5">
                      <Clock className="w-4 h-4 text-brand-cyan" />
                      {trial.duration} Hours
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-50 px-2 py-1 rounded-md border border-brand-navy/5">
                      <DollarSign className="w-4 h-4 text-brand-cyan" />
                      ${trial.payRate}/hr (${trial.duration * trial.payRate} Total)
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 min-w-[140px]">
                {/* Worker Actions */}
                {!isEmployer && trial.status === "PENDING" && (
                  <button 
                    onClick={() => handleStatusChange(trial.id, "ACCEPTED")}
                    disabled={loadingId === trial.id}
                    className="w-full bg-brand-cyan text-brand-navy px-4 py-2 rounded-lg font-bold hover:bg-brand-cyan/90 transition-colors shadow-sm disabled:opacity-50 text-sm flex justify-center items-center gap-2"
                  >
                    {loadingId === trial.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    Accept Trial
                  </button>
                )}
                {!isEmployer && trial.status === "ACCEPTED" && (
                  <button 
                    onClick={() => handleStatusChange(trial.id, "CHECKED_IN")}
                    disabled={loadingId === trial.id}
                    className="w-full bg-brand-navy text-white px-4 py-2 rounded-lg font-bold hover:bg-brand-navy/90 transition-colors shadow-sm disabled:opacity-50 text-sm flex justify-center items-center gap-2"
                  >
                    {loadingId === trial.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    Check In
                  </button>
                )}
                {!isEmployer && trial.status === "CHECKED_IN" && (
                  <button 
                    onClick={() => handleStatusChange(trial.id, "CHECKED_OUT")}
                    disabled={loadingId === trial.id}
                    className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-purple-700 transition-colors shadow-sm disabled:opacity-50 text-sm flex justify-center items-center gap-2"
                  >
                    {loadingId === trial.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    Check Out
                  </button>
                )}

                {/* Employer Actions */}
                {isEmployer && trial.status === "CHECKED_OUT" && (
                  <button 
                    onClick={() => handleStatusChange(trial.id, "APPROVED")}
                    disabled={loadingId === trial.id}
                    className="w-full bg-green-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-600 transition-colors shadow-sm disabled:opacity-50 text-sm flex justify-center items-center gap-2"
                  >
                    {loadingId === trial.id && <Loader2 className="w-4 h-4 animate-spin" />}
                    Approve Shift
                  </button>
                )}
                {isEmployer && trial.status === "APPROVED" && (
                  <button 
                    onClick={() => handleOpenPayment(trial)}
                    className="w-full bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold hover:bg-emerald-600 transition-colors shadow-sm text-sm flex justify-center items-center gap-2"
                  >
                    Pay for Shift
                  </button>
                )}
              </div>
              
            </div>
          </div>
        );
      })}

      {paymentModalOpen && selectedTrialForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative overflow-hidden">
            {paymentSuccess ? (
              <div className="text-center py-8 animate-in zoom-in duration-300">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-brand-navy mb-2">Payment Successful!</h3>
                <p className="text-brand-navy/60 font-medium">
                  You've successfully paid for the trial shift. The worker has been notified.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-brand-navy">Secure Checkout</h3>
                    <p className="text-brand-navy/60 text-sm font-medium">Powered by Stripe (Mock)</p>
                  </div>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl mb-8 border border-brand-navy/5">
                  <div className="flex justify-between text-sm font-medium text-brand-navy/60 mb-2">
                    <span>Trial Shift with {selectedTrialForPayment.worker.name}</span>
                    <span>{selectedTrialForPayment.duration} hrs</span>
                  </div>
                  <div className="flex justify-between text-sm font-medium text-brand-navy/60 mb-4 pb-4 border-b border-brand-navy/10">
                    <span>Rate</span>
                    <span>${selectedTrialForPayment.payRate}/hr</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <span className="font-bold text-brand-navy">Total Due</span>
                    <span className="text-2xl font-extrabold text-brand-cyan">
                      ${selectedTrialForPayment.duration * selectedTrialForPayment.payRate}.00
                    </span>
                  </div>
                </div>

                <button 
                  onClick={processPayment}
                  disabled={paymentProcessing}
                  className="w-full h-14 bg-brand-navy text-white rounded-xl font-bold text-lg flex items-center justify-center gap-2 hover:bg-brand-navy/90 transition-all shadow-lg hover:shadow-xl disabled:opacity-70 disabled:hover:shadow-none"
                >
                  {paymentProcessing ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                  ) : (
                    <>Pay ${selectedTrialForPayment.duration * selectedTrialForPayment.payRate}.00</>
                  )}
                </button>
                <button 
                  onClick={() => setPaymentModalOpen(false)}
                  disabled={paymentProcessing}
                  className="w-full mt-4 h-12 text-brand-navy/60 font-bold hover:text-brand-navy hover:bg-slate-50 rounded-xl transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
