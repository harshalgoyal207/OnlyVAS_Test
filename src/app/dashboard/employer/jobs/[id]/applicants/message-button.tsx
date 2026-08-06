"use client";

import { useState } from "react";
import { startConversation } from "@/actions/messages";
import { useRouter } from "next/navigation";
import { Loader2, MessageSquare } from "lucide-react";

export function MessageButton({ workerId }: { workerId: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleMessage = async () => {
    setIsLoading(true);
    const result = await startConversation(workerId);
    if (result.success) {
      router.push("/dashboard/messages");
    } else {
      setIsLoading(false);
      alert(result.error || "Failed to start conversation");
    }
  };

  return (
    <button 
      onClick={handleMessage}
      disabled={isLoading}
      className="flex items-center justify-center gap-2 flex-1 sm:flex-none bg-brand-navy text-white hover:bg-brand-navy/90 px-4 py-2 rounded-lg font-semibold transition-colors text-sm disabled:opacity-70"
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
      Message
    </button>
  );
}
