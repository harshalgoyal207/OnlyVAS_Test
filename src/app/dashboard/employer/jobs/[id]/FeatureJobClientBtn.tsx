"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function FeatureJobClientBtn({ jobId }: { jobId: string }) {
  const [loading, setLoading] = useState(false);
  const [tier, setTier] = useState("STANDARD");
  const [days, setDays] = useState("7");

  const handleFeature = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/jobs/${jobId}/feature`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tier,
          durationDays: parseInt(days, 10)
        })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        toast.error(data.error || "Failed to initiate feature checkout");
        setLoading(false);
        return;
      }

      if (data.url) {
        window.location.href = data.url;
      }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
      setLoading(false);
    }
  };

  const pricePerDay = tier === "PREMIUM" ? 20 : 10;
  const total = pricePerDay * parseInt(days, 10);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2 text-indigo-900">
        <Select value={tier} onValueChange={setTier}>
          <SelectTrigger className="bg-white/90 border-none">
            <SelectValue placeholder="Tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="STANDARD">Standard ($10/day)</SelectItem>
            <SelectItem value="PREMIUM">Premium ($20/day)</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="bg-white/90 border-none">
            <SelectValue placeholder="Duration" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="3">3 Days</SelectItem>
            <SelectItem value="7">7 Days</SelectItem>
            <SelectItem value="14">14 Days</SelectItem>
            <SelectItem value="30">30 Days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <button
        onClick={handleFeature}
        disabled={loading}
        className="w-full flex justify-center items-center gap-2 bg-brand-cyan text-brand-navy px-4 py-3 rounded-xl font-bold hover:bg-brand-cyan/90 transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Feature Job for $${total}`}
      </button>
    </div>
  );
}
