"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function WorkerAssessmentsPage() {
  const [assessments, setAssessments] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/assessments")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAssessments(data);
      });
  }, []);

  const handleStart = async (id: string) => {
    try {
      const res = await fetch(`/api/assessments/${id}/start`, { method: "POST" });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || data.message || "Failed to start assessment");
        if (data.resume) {
          router.push(`/dashboard/worker/assessments/${id}/take`);
        }
        return;
      }

      router.push(`/dashboard/worker/assessments/${id}/take`);
    } catch (err) {
      toast.error("An error occurred");
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Skills Assessments</h1>
      <div className="grid gap-6 md:grid-cols-2">
        {assessments.map(assessment => (
          <Card key={assessment.id}>
            <CardHeader>
              <CardTitle>{assessment.title}</CardTitle>
              <CardDescription>{assessment.category}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{assessment.description}</p>
            </CardContent>
            <CardFooter>
              <Button onClick={() => handleStart(assessment.id)}>Start / Retake</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
