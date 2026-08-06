"use client";

import { useTransition } from "react";
import { deleteJobAsAdmin } from "@/actions/admin";
import { Trash2 } from "lucide-react";

export function JobActionsMenu({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button 
      onClick={() => {
        if(window.confirm("Are you sure you want to delete this job?")) {
          startTransition(() => deleteJobAsAdmin(jobId));
        }
      }}
      disabled={isPending}
      className="text-red-500 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50 disabled:opacity-50 inline-flex items-center justify-center"
      title="Delete Job"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
