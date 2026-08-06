"use client";

import { useState } from "react";
import { generateTrackingCode } from "@/actions/admin";
import { Loader2 } from "lucide-react";

export function GenerateCodeButton({ userId }: { userId: string }) {
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    const result = await generateTrackingCode(userId);
    if (!result.success) {
      alert("Failed to generate code");
    }
    setIsLoading(false);
  };

  return (
    <button 
      onClick={handleGenerate}
      disabled={isLoading}
      className="text-xs bg-brand-cyan/20 text-brand-cyan px-2 py-1 rounded hover:bg-brand-cyan/30 transition-colors font-medium flex items-center justify-center min-w-[100px]"
    >
      {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : "Generate Code"}
    </button>
  );
}
