"use client";

import { useTransition } from "react";
import { suspendUser } from "@/actions/admin";
import { Ban } from "lucide-react";

export function UserActionsMenu({ userId, currentRole }: { userId: string, currentRole: string }) {
  const [isPending, startTransition] = useTransition();

  if (currentRole === "ADMIN") return <span className="text-xs text-brand-navy/30">N/A</span>;

  return (
    <button 
      onClick={() => startTransition(() => suspendUser(userId))}
      disabled={isPending}
      className="text-red-500 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50 disabled:opacity-50 inline-flex items-center justify-center"
      title="Suspend User"
    >
      <Ban className="w-4 h-4" />
    </button>
  );
}
