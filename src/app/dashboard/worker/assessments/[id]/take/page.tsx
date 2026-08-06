"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function TakeAssessmentPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // In a real app we'd fetch the attempt and the questions from the backend.
  // Mocking questions for UI demonstration
  const questions = [
    { id: "q1", text: "What is 2+2?", type: "MULTIPLE_CHOICE", options: ["3", "4", "5"] },
    { id: "q2", text: "Explain your experience with React.", type: "SHORT_ANSWER" }
  ];

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const formattedAnswers = Object.entries(answers).map(([questionId, answerText]) => ({
        questionId,
        answerText
      }));

      // NOTE: Normally we'd use the attemptId from the start endpoint, not params.id
      // but for demonstration purposes, this posts to the submit endpoint.
      const res = await fetch(`/api/attempts/${params.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: formattedAnswers })
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to submit assessment");
      } else {
        toast.success(`Assessment submitted! Status: ${data.status}`);
        router.push("/dashboard/worker/assessments");
      }
    } catch (error) {
      toast.error("An error occurred during submission");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Take Assessment</h1>
      
      {questions.map((q, i) => (
        <Card key={q.id} className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Question {i + 1}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">{q.text}</p>
            {q.type === "MULTIPLE_CHOICE" ? (
              <div className="space-y-2">
                {q.options?.map(opt => (
                  <label key={opt} className="flex items-center space-x-2">
                    <input 
                      type="radio" 
                      name={q.id} 
                      value={opt}
                      onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            ) : (
              <textarea 
                className="w-full p-3 border rounded-md"
                rows={4}
                onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
              />
            )}
          </CardContent>
        </Card>
      ))}

      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Assessment
        </Button>
      </div>
    </div>
  );
}
