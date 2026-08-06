"use client";

import { useState } from "react";
import { processVerification } from "@/actions/admin";
import { Check, X, Loader2 } from "lucide-react";

export function VerificationActionButtons({ verificationId }: { verificationId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleProcess = async (status: "VERIFIED" | "FAILED") => {
    setIsLoading(true);
    await processVerification(verificationId, status);
    setIsLoading(false);
  };

  return (
    <div className="flex gap-2 w-full sm:w-auto">
      <button 
        onClick={() => handleProcess("FAILED")}
        disabled={isLoading}
        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 rounded-lg font-semibold transition-colors text-sm disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="w-4 h-4" />}
        Reject
      </button>
      <button 
        onClick={() => handleProcess("VERIFIED")}
        disabled={isLoading}
        className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2 bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 rounded-lg font-semibold transition-colors text-sm disabled:opacity-50"
      >
        {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
        Approve
      </button>
    </div>
  );
}
