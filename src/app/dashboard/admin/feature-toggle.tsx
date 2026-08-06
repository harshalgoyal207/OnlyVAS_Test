"use client";

import { toggleFeatureFlag } from "@/actions/feature-flags";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export function FeatureToggle({ flagKey, initialValue, label, description }: { flagKey: string, initialValue: boolean, label: string, description: string }) {
  const [isActive, setIsActive] = useState(initialValue);
  const [isLoading, setIsLoading] = useState(false);

  const handleToggle = async () => {
    setIsLoading(true);
    const newValue = !isActive;
    const res = await toggleFeatureFlag(flagKey, newValue);
    if (res.success) {
      setIsActive(newValue);
    }
    setIsLoading(false);
  };

  return (
    <div className="flex items-center justify-between p-6 bg-white border border-brand-navy/10 rounded-2xl shadow-sm">
      <div className="pr-6">
        <h3 className="font-bold text-brand-navy text-lg">{label}</h3>
        <p className="text-sm text-brand-navy/60 mt-1">{description}</p>
      </div>
      <button 
        onClick={handleToggle}
        disabled={isLoading}
        className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${isActive ? 'bg-brand-cyan' : 'bg-slate-200'} disabled:opacity-50`}
      >
        <span className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${isActive ? 'translate-x-7' : 'translate-x-1'}`} />
        {isLoading && <Loader2 className="absolute -right-6 w-4 h-4 animate-spin text-brand-navy/40" />}
      </button>
    </div>
  );
}
