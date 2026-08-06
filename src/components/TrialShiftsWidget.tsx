"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Briefcase, CheckCircle2, XCircle, Clock, CheckSquare } from "lucide-react";

interface TrialShift {
  id: string;
  status: string;
  scheduledStart: string;
  scheduledEnd: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  paymentAmount: number | null;
  paymentStatus: string;
  notes: string | null;
  application: {
    job: { title: string };
  };
  employer: { fullName: string };
  worker: { fullName: string };
}

export function TrialShiftsWidget({ role }: { role: "WORKER" | "EMPLOYER" }) {
  const [trials, setTrials] = useState<TrialShift[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/trial-shifts")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTrials(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (id: string, action: string) => {
    try {
      const res = await fetch(`/api/trial-shifts/${id}/${action}`, { method: action === "accept" || action === "decline" || action === "approve" || action === "reject" ? "PATCH" : "POST" });
      const data = await res.json();
      if (res.ok) {
        window.location.reload();
      } else {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div>Loading trial shifts...</div>;

  const activeTrials = trials.filter(t => ["PROPOSED", "ACCEPTED", "CHECKED_IN", "CHECKED_OUT"].includes(t.status));

  if (activeTrials.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-muted-foreground" />
            Trial Shifts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No active trial shifts.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-purple-200 shadow-sm">
      <CardHeader className="bg-purple-50/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-purple-800">
          <Briefcase className="w-5 h-5" />
          Trial Shifts ({activeTrials.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        {activeTrials.map(trial => (
          <div key={trial.id} className="border rounded-xl p-4 bg-background">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-bold text-base">{trial.application.job.title}</h4>
                <p className="text-sm text-muted-foreground">
                  With {role === "WORKER" ? trial.employer.fullName : trial.worker.fullName}
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                  <Clock className="w-4 h-4" />
                  <span>
                    {new Date(trial.scheduledStart).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })} - 
                    {new Date(trial.scheduledEnd).toLocaleTimeString([], { timeStyle: 'short' })}
                  </span>
                </div>
                {trial.paymentAmount && (
                  <div className="text-sm font-medium text-green-600 mt-1">
                    Pay: ${trial.paymentAmount} ({trial.paymentStatus})
                  </div>
                )}
              </div>
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                {trial.status.replace("_", " ")}
              </Badge>
            </div>

            {/* Actions for Worker */}
            {role === "WORKER" && (
              <div className="mt-4 pt-4 border-t flex gap-2">
                {trial.status === "PROPOSED" && (
                  <>
                    <Button size="sm" onClick={() => handleAction(trial.id, "accept")} className="bg-purple-600 hover:bg-purple-700">
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Accept
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleAction(trial.id, "decline")}>
                      <XCircle className="w-4 h-4 mr-2" /> Decline
                    </Button>
                  </>
                )}
                {trial.status === "ACCEPTED" && (
                  <Button size="sm" onClick={() => handleAction(trial.id, "check-in")}>
                    Check In Now
                  </Button>
                )}
                {trial.status === "CHECKED_IN" && (
                  <Button size="sm" variant="destructive" onClick={() => handleAction(trial.id, "check-out")}>
                    Check Out
                  </Button>
                )}
                {trial.status === "CHECKED_OUT" && (
                  <div className="text-sm text-muted-foreground">
                    Checked out at {new Date(trial.checkOutAt!).toLocaleTimeString()}. Waiting for employer review.
                  </div>
                )}
              </div>
            )}

            {/* Actions for Employer */}
            {role === "EMPLOYER" && (
              <div className="mt-4 pt-4 border-t">
                {trial.status === "PROPOSED" && (
                  <div className="text-sm text-muted-foreground">Waiting for worker to accept.</div>
                )}
                {trial.status === "ACCEPTED" && (
                  <div className="text-sm text-muted-foreground">Worker accepted. Waiting for check-in.</div>
                )}
                {trial.status === "CHECKED_IN" && (
                  <div className="text-sm text-muted-foreground">Worker is currently checked in!</div>
                )}
                {trial.status === "CHECKED_OUT" && (
                  <div className="flex flex-col gap-3">
                    <div className="bg-slate-50 p-3 rounded-md text-sm">
                      <p><strong>Check-in:</strong> {new Date(trial.checkInAt!).toLocaleString()}</p>
                      <p><strong>Check-out:</strong> {new Date(trial.checkOutAt!).toLocaleString()}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleAction(trial.id, "approve")} className="bg-green-600 hover:bg-green-700">
                        <CheckSquare className="w-4 h-4 mr-2" /> Approve & Move to Offer
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => handleAction(trial.id, "reject")}>
                        <XCircle className="w-4 h-4 mr-2" /> Reject
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>
        ))}
      </CardContent>
    </Card>
  );
}
