"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Briefcase } from "lucide-react";

interface ProposeTrialModalProps {
  applicationId: string;
}

export function ProposeTrialModal({ applicationId }: ProposeTrialModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scheduledStart, setScheduledStart] = useState("");
  const [scheduledEnd, setScheduledEnd] = useState("");
  const [paymentAmount, setPaymentAmount] = useState<number | "">("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduledStart || !scheduledEnd) return alert("Please provide start and end times.");
    
    setLoading(true);
    try {
      const res = await fetch(`/api/applications/${applicationId}/trial-shifts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduledStart: new Date(scheduledStart).toISOString(),
          scheduledEnd: new Date(scheduledEnd).toISOString(),
          paymentAmount: paymentAmount === "" ? null : Number(paymentAmount),
          notes
        })
      });

      if (res.ok) {
        setIsOpen(false);
        alert("Trial Shift proposed successfully!");
        // Optional: Trigger reload
      } else {
        const err = await res.json();
        alert("Error: " + JSON.stringify(err.error));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button 
        variant="outline" 
        size="sm" 
        className="w-full mt-3 bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
        onClick={() => setIsOpen(true)}
      >
        <Briefcase className="w-4 h-4 mr-2" /> Propose Trial
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
            <h2 className="text-xl font-bold mb-4">Propose Trial Shift</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Start Time (Local)</label>
                <Input 
                  type="datetime-local"
                  className="mt-1"
                  value={scheduledStart}
                  onChange={e => setScheduledStart(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium">End Time (Local)</label>
                <Input 
                  type="datetime-local"
                  className="mt-1"
                  value={scheduledEnd}
                  onChange={e => setScheduledEnd(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-medium">Payment Amount ($)</label>
                <Input 
                  type="number"
                  className="mt-1"
                  placeholder="Leave empty if unpaid"
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(e.target.value ? Number(e.target.value) : "")}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Notes / Instructions</label>
                <Textarea 
                  className="mt-1"
                  placeholder="E.g. Please join this Slack channel..."
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t mt-6">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Sending..." : "Send Proposal"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
