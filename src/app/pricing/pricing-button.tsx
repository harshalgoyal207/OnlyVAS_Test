"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { createCheckoutSession } from "@/actions/billing";
import { useRouter } from "next/navigation";

export function PricingButton({ priceId, plan, isLoggedIn, userRole }: { priceId: string, plan: string, isLoggedIn: boolean, userRole?: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleCheckout = async () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }

    if (userRole !== "EMPLOYER") {
      alert("Only employers can subscribe to this plan.");
      return;
    }

    setIsLoading(true);
    const result = await createCheckoutSession(priceId, plan);
    
    if (result.url) {
      window.location.href = result.url;
    } else {
      alert(result.error || "Failed to start checkout");
      setIsLoading(false);
    }
  };

  return (
    <button 
      onClick={handleCheckout}
      disabled={isLoading}
      className="block w-full py-4 text-center rounded-xl bg-brand-cyan text-brand-navy font-bold hover:bg-brand-cyan/90 transition-colors disabled:opacity-70 flex justify-center items-center gap-2"
    >
      {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Start Hiring"}
    </button>
  );
}
