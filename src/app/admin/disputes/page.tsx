"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertTriangle, UserX, AlertCircle } from "lucide-react";
import Link from "next/link";
import { Textarea } from "@/components/ui/textarea";

interface Dispute {
  id: string;
  category: string;
  status: string;
  description: string;
  createdAt: string;
  resolution?: string;
  against: { fullName: string; role: string };
  filedBy: { fullName: string; role: string };
}

export default function AdminDisputesPage() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);
  const [resolutionNote, setResolutionNote] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/admin/disputes")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setDisputes(data);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleResolve = async (id: string, status: "RESOLVED" | "DISMISSED") => {
    const note = resolutionNote[id];
    if (!note || note.trim().length === 0) {
      alert("Resolution note is required");
      return;
    }

    try {
      const res = await fetch(`/api/admin/disputes/${id}/resolve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, resolution: note })
      });

      if (res.ok) {
        setDisputes(prev => prev.map(d => d.id === id ? { ...d, status, resolution: note } : d));
      } else {
        const err = await res.json();
        alert(`Error: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="p-8 text-center">Loading disputes...</div>;

  return (
    <div className="max-w-5xl mx-auto p-4 space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <AlertTriangle className="w-8 h-8 text-orange-500" />
        <h1 className="text-3xl font-bold">Dispute Mediation</h1>
      </div>

      <div className="grid gap-6">
        {disputes.length === 0 && <p className="text-muted-foreground">No disputes found.</p>}
        {disputes.map(dispute => (
          <Card key={dispute.id} className={dispute.status === 'OPEN' ? 'border-orange-200 shadow-sm' : ''}>
            <CardHeader className="flex flex-row items-center justify-between bg-slate-50/50 pb-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  {dispute.category}
                  <Badge variant={
                    dispute.status === 'OPEN' ? 'destructive' : 
                    dispute.status === 'RESOLVED' ? 'default' : 'secondary'
                  }>
                    {dispute.status}
                  </Badge>
                </CardTitle>
                <div className="text-sm text-muted-foreground mt-1">
                  Filed on {new Date(dispute.createdAt).toLocaleDateString()}
                </div>
              </div>
              <Button variant="outline" asChild>
                <Link href={`/dashboard/disputes/${dispute.id}`}>View Thread</Link>
              </Button>
            </CardHeader>
            <CardContent className="pt-6 grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Filed By</div>
                  <div className="flex items-center gap-2 font-medium">
                    {dispute.filedBy.fullName} <Badge variant="outline" className="text-[10px]">{dispute.filedBy.role}</Badge>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Against</div>
                  <div className="flex items-center gap-2 font-medium text-red-700">
                    {dispute.against.fullName} <Badge variant="outline" className="text-[10px] border-red-200">{dispute.against.role}</Badge>
                  </div>
                </div>
                <div>
                  <div className="text-xs font-semibold text-muted-foreground uppercase mb-1">Description</div>
                  <p className="text-sm border-l-2 pl-3 border-slate-200">{dispute.description}</p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-lg border">
                {dispute.status === "OPEN" || dispute.status === "UNDER_REVIEW" ? (
                  <div className="space-y-3">
                    <div className="text-sm font-semibold flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-blue-500"/> Mediation Action
                    </div>
                    <Textarea 
                      placeholder="Enter resolution note (visible to both parties & triggers reputation recalculation)..."
                      value={resolutionNote[dispute.id] || ""}
                      onChange={(e) => setResolutionNote({ ...resolutionNote, [dispute.id]: e.target.value })}
                      className="text-sm h-24"
                    />
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={() => handleResolve(dispute.id, "DISMISSED")}>Dismiss</Button>
                      <Button onClick={() => handleResolve(dispute.id, "RESOLVED")}>Resolve & Penalize</Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="font-semibold text-green-700">Resolution Note:</div>
                    <p className="whitespace-pre-wrap">{dispute.resolution}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
