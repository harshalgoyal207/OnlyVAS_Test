"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { ReviewModal } from "@/components/review-modal";

export function ReviewButton({ jobId, revieweeId }: { jobId: string, revieweeId: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center justify-center gap-1.5 flex-1 sm:flex-none bg-yellow-100 text-yellow-700 hover:bg-yellow-200 border border-yellow-200 px-4 py-2 rounded-lg font-semibold transition-colors text-sm"
      >
        <Star className="w-4 h-4 fill-yellow-700" />
        Review
      </button>

      {isOpen && (
        <ReviewModal 
          jobId={jobId} 
          revieweeId={revieweeId} 
          onClose={() => setIsOpen(false)} 
        />
      )}
    </>
  );
}
