"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Video, Phone, Users, Clock, Check, X, Download } from "lucide-react";

interface SlotOption {
  id: string;
  proposedTime: string;
  isSelected: boolean;
}

interface Interview {
  id: string;
  status: string;
  method: string;
  locationOrLink: string | null;
  durationMinutes: number;
  scheduledAt: string | null;
  slotOptions: SlotOption[];
  application: {
    job: { title: string };
    workerId: string;
    jobId: string;
  };
  proposedBy: { fullName: string };
}

export function InterviewsWidget({ role }: { role: "WORKER" | "EMPLOYER" }) {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState<string | null>(null);

  useEffect(() => {
    // We fetch interviews relevant to the user
    // A quick endpoint to get user's interviews will be needed.
    // For now, let's pretend we have a GET /api/interviews endpoint
    fetch("/api/interviews")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setInterviews(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleConfirmSlot = async (interviewId: string, slotOptionId: string) => {
    setConfirming(slotOptionId);
    try {
      const res = await fetch(`/api/interviews/${interviewId}/confirm`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotOptionId })
      });
      const data = await res.json();
      if (res.ok) {
        if (data.hasConflict) {
          alert("Warning: You have another overlapping interview, but this was confirmed.");
        }
        window.location.reload();
      } else {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setConfirming(null);
    }
  };

  if (loading) return <div>Loading interviews...</div>;

  const activeInterviews = interviews.filter(i => ["PROPOSED", "CONFIRMED", "RESCHEDULED"].includes(i.status));

  if (activeInterviews.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5 text-muted-foreground" />
            Interviews
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No upcoming interviews.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-blue-200 shadow-sm">
      <CardHeader className="bg-blue-50/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-blue-800">
          <Calendar className="w-5 h-5" />
          Active Interviews ({activeInterviews.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {activeInterviews.map(interview => (
          <div key={interview.id} className="border rounded-xl p-4 bg-background">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-bold text-base">{interview.application.job.title}</h4>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                  {interview.method === 'VIDEO_CALL' && <Video className="w-4 h-4" />}
                  {interview.method === 'PHONE' && <Phone className="w-4 h-4" />}
                  {interview.method === 'IN_PERSON' && <Users className="w-4 h-4" />}
                  <span>{interview.durationMinutes} min</span>
                  <span>•</span>
                  <span>{interview.method.replace('_', ' ')}</span>
                </div>
              </div>
              <Badge variant={interview.status === 'CONFIRMED' ? 'default' : 'secondary'} className={interview.status === 'CONFIRMED' ? 'bg-green-600' : ''}>
                {interview.status}
              </Badge>
            </div>

            {interview.status === "CONFIRMED" && interview.scheduledAt && (
              <div className="bg-green-50 p-3 rounded-lg border border-green-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 font-medium text-green-900">
                  <Clock className="w-5 h-5 text-green-600" />
                  {new Date(interview.scheduledAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
                <Button size="sm" variant="outline" className="text-green-700 border-green-300 hover:bg-green-100" asChild>
                  <a href={`/api/interviews/${interview.id}/calendar`} download>
                    <Download className="w-4 h-4 mr-2" /> Add to Calendar
                  </a>
                </Button>
              </div>
            )}

            {(interview.status === "PROPOSED" || interview.status === "RESCHEDULED") && role === "WORKER" && (
              <div className="bg-slate-50 p-3 rounded-lg border">
                <p className="text-sm font-medium mb-3">Proposed Times (Select one):</p>
                <div className="space-y-2">
                  {interview.slotOptions.map(slot => (
                    <div key={slot.id} className="flex items-center justify-between bg-white border p-2 rounded-md">
                      <span className="text-sm">
                        {new Date(slot.proposedTime).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                      <Button 
                        size="sm" 
                        onClick={() => handleConfirmSlot(interview.id, slot.id)}
                        disabled={confirming !== null}
                      >
                        {confirming === slot.id ? "Confirming..." : "Confirm"}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(interview.status === "PROPOSED" || interview.status === "RESCHEDULED") && role === "EMPLOYER" && (
              <div className="bg-slate-50 p-3 rounded-lg border text-sm text-muted-foreground">
                Waiting for the worker to confirm a time slot.
              </div>
            )}

          </div>
        ))}
      </CardContent>
    </Card>
  );
}
