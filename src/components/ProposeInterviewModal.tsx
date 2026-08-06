"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "lucide-react";

interface ProposeInterviewModalProps {
  applicationId: string;
}

export function ProposeInterviewModal({ applicationId }: ProposeInterviewModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [method, setMethod] = useState("VIDEO_CALL");
  const [locationOrLink, setLocationOrLink] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [slots, setSlots] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validSlots = slots.filter(s => s.trim() !== "");
    if (validSlots.length === 0) return alert("Please propose at least one time slot.");
    
    // Convert local datetime-local to ISO string
    const proposedTimes = validSlots.map(s => new Date(s).toISOString());

    setLoading(true);
    try {
      const res = await fetch(`/api/applications/${applicationId}/interviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          locationOrLink,
          durationMinutes: Number(durationMinutes),
          proposedTimes
        })
      });

      if (res.ok) {
        setIsOpen(false);
        alert("Interview slots proposed successfully!");
        // We could refresh but let's just close for now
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
        className="w-full mt-3 bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
        onClick={() => setIsOpen(true)}
      >
        <Calendar className="w-4 h-4 mr-2" /> Propose Interview
      </Button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 relative">
            <h2 className="text-xl font-bold mb-4">Propose Interview Times</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium">Method</label>
                <select 
                  className="w-full mt-1 p-2 border rounded-md"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                >
                  <option value="VIDEO_CALL">Video Call</option>
                  <option value="PHONE">Phone</option>
                  <option value="IN_PERSON">In Person</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Location / Link</label>
                <Input 
                  className="mt-1"
                  placeholder="e.g. Zoom link or Office address"
                  value={locationOrLink}
                  onChange={e => setLocationOrLink(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">Duration (Minutes)</label>
                <Input 
                  type="number"
                  className="mt-1"
                  value={durationMinutes}
                  onChange={e => setDurationMinutes(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Time Slots (Local Time)</label>
                {slots.map((slot, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <Input 
                      type="datetime-local" 
                      value={slot}
                      onChange={e => {
                        const newSlots = [...slots];
                        newSlots[i] = e.target.value;
                        setSlots(newSlots);
                      }}
                    />
                    {slots.length > 1 && (
                      <Button type="button" variant="outline" onClick={() => setSlots(slots.filter((_, idx) => idx !== i))}>X</Button>
                    )}
                  </div>
                ))}
                <Button type="button" variant="link" onClick={() => setSlots([...slots, ""])} className="px-0">
                  + Add another option
                </Button>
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
