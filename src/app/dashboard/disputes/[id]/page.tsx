"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface Message {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    fullName: string;
    role: string;
  };
}

export default function DisputeThreadPage() {
  const { id } = useParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch(`/api/disputes/${id}/messages`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setMessages(data);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSend = async () => {
    if (!content.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/disputes/${id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content })
      });
      if (res.ok) {
        const newMessage = await res.json();
        // Since we don't have full author details in the response easily without joining,
        // we can just re-fetch or optimistically append with placeholder.
        window.location.reload(); 
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-muted-foreground">Loading thread...</div>;

  return (
    <div className="max-w-3xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Dispute Thread</h1>
        <Badge variant="outline">Case #{id}</Badge>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="flex flex-col h-[500px]">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-muted-foreground mt-10">No messages yet.</div>
              ) : (
                messages.map(msg => (
                  <div key={msg.id} className={`flex flex-col ${msg.author.role === 'ADMIN' ? 'items-center' : 'items-start'}`}>
                    <div className={`max-w-[80%] rounded-lg p-3 ${
                      msg.author.role === 'ADMIN' ? 'bg-slate-800 text-white' : 
                      'bg-muted'
                    }`}>
                      <div className="text-xs font-semibold mb-1 opacity-70 flex justify-between gap-4">
                        <span>{msg.author.fullName} {msg.author.role === 'ADMIN' && '(Admin)'}</span>
                        <span>{new Date(msg.createdAt).toLocaleString()}</span>
                      </div>
                      <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="p-4 border-t bg-slate-50/50">
              <Textarea 
                placeholder="Type your message to the mediator and other party..." 
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[100px] mb-2"
              />
              <div className="flex justify-end">
                <Button onClick={handleSend} disabled={!content.trim() || sending}>
                  {sending ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
