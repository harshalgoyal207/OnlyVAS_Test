"use client";

import { useEffect, useState } from "react";
import { ToggleLeft, ToggleRight, Loader2 } from "lucide-react";

export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/feature-flags")
      .then(res => res.json())
      .then(data => {
        if (data.success) setFlags(data.featureFlags);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const toggleFlag = async (key: string, currentEnabled: boolean) => {
    // Optimistic UI update
    setFlags(prev => prev.map(f => f.key === key ? { ...f, enabled: !currentEnabled } : f));
    
    try {
      const res = await fetch(`/api/admin/feature-flags/${key}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: !currentEnabled })
      });
      
      if (!res.ok) {
        throw new Error("Failed to update");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update feature flag. Rolling back.");
      // Rollback
      setFlags(prev => prev.map(f => f.key === key ? { ...f, enabled: currentEnabled } : f));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-brand-cyan" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-brand-navy mb-6">Feature Flags</h1>
      
      <div className="bg-white rounded-2xl border border-black/5 shadow-sm overflow-hidden">
        <div className="p-6">
          <p className="text-brand-navy/60 mb-6">
            Toggle features on or off globally. Changes take effect almost immediately without a redeploy.
          </p>
          
          <div className="space-y-4">
            {flags.map((flag) => (
              <div key={flag.key} className="flex items-center justify-between p-4 border border-black/5 rounded-xl hover:bg-slate-50 transition-colors">
                <div>
                  <h3 className="font-bold text-brand-navy font-mono">{flag.key}</h3>
                  {flag.description && <p className="text-sm text-brand-navy/60 mt-1">{flag.description}</p>}
                </div>
                
                <button 
                  onClick={() => toggleFlag(flag.key, flag.enabled)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                    flag.enabled ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-brand-navy/50'
                  }`}
                >
                  {flag.enabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                  {flag.enabled ? "ENABLED" : "DISABLED"}
                </button>
              </div>
            ))}
            
            {flags.length === 0 && (
              <div className="text-center p-8 text-brand-navy/50">
                No feature flags found. They might be created dynamically when used.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
