"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ChevronRight, MessageSquare } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Dispute {
  id: string;
  category: string;
  status: string;
  createdAt: string;
  against: { fullName: string };
  filedBy: { fullName: string };
}

export function DisputesWidget() {
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/disputes")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDisputes(data);
        }
      })
      .catch((err) => console.error("Failed to load disputes", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return null; // Or a skeleton

  const openDisputes = disputes.filter(d => d.status !== "RESOLVED" && d.status !== "DISMISSED");

  if (openDisputes.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-muted-foreground" />
            Active Disputes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">You have no active disputes.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-orange-200 shadow-sm">
      <CardHeader className="bg-orange-50/50 pb-4">
        <CardTitle className="text-lg flex items-center gap-2 text-orange-800">
          <AlertTriangle className="w-5 h-5" />
          Active Disputes ({openDisputes.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4 space-y-3">
        {openDisputes.map((dispute) => (
          <div key={dispute.id} className="flex flex-col gap-2 p-3 border rounded-lg bg-background">
            <div className="flex justify-between items-start">
              <div className="font-medium text-sm">{dispute.category}</div>
              <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">
                {dispute.status}
              </Badge>
            </div>
            <div className="text-xs text-muted-foreground flex justify-between items-center mt-2">
              <span className="flex items-center gap-1">
                <MessageSquare className="w-3 h-3" />
                Against: {dispute.against.fullName}
              </span>
              <Button variant="ghost" size="sm" asChild className="h-6 text-xs px-2">
                <Link href={`/dashboard/disputes/${dispute.id}`}>
                  View Thread <ChevronRight className="w-3 h-3 ml-1" />
                </Link>
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
