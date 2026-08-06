"use client";

import { useState } from "react";
import { submitReview } from "@/actions/reviews";
import { Star, Loader2, X } from "lucide-react";

export function ReviewModal({ 
  jobId, 
  revieweeId, 
  onClose 
}: { 
  jobId: string;
  revieweeId: string;
  onClose: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      setError("Please select a rating.");
      return;
    }

    setIsLoading(true);
    setError("");
    const result = await submitReview(jobId, revieweeId, rating, comment);
    
    if (result.success) {
      onClose();
    } else {
      setError(result.error || "Failed to submit review");
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-brand-navy/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center p-6 border-b border-brand-navy/10">
          <h2 className="text-xl font-bold text-brand-navy">Leave a Review</h2>
          <button onClick={onClose} className="text-brand-navy/40 hover:text-brand-navy transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-brand-navy mb-2">Overall Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="focus:outline-none transition-transform hover:scale-110"
                >
                  <Star 
                    className={`w-10 h-10 ${
                      star <= (hoverRating || rating) 
                        ? 'fill-yellow-400 text-yellow-400' 
                        : 'text-slate-200'
                    }`} 
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-brand-navy mb-2">Written Feedback</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience working with this person..."
              className="w-full bg-slate-50 border border-brand-navy/10 rounded-xl px-4 py-3 text-brand-navy focus:outline-none focus:ring-2 focus:ring-brand-cyan/50 min-h-[120px] resize-none text-sm"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-brand-navy/10">
            <button 
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 font-bold text-brand-navy/60 hover:text-brand-navy transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={isLoading}
              className="bg-brand-cyan text-brand-navy px-8 py-2.5 rounded-xl font-bold hover:bg-brand-cyan/90 transition-colors shadow-sm disabled:opacity-70 flex justify-center items-center gap-2"
            >
              {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
              Submit Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
