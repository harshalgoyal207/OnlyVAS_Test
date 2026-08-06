"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Loader2, Plus, Edit } from "lucide-react";

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [priceMonthly, setPriceMonthly] = useState<number | "">("");
  const [stripePriceId, setStripePriceId] = useState("");
  const [features, setFeatures] = useState(""); // Comma separated

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/plans");
      const data = await res.json();
      if (Array.isArray(data)) setPlans(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          priceMonthly: Number(priceMonthly),
          stripePriceId,
          features: features.split(",").map(f => f.trim()).filter(f => f.length > 0)
        })
      });

      if (res.ok) {
        setShowForm(false);
        setName(""); setPriceMonthly(""); setStripePriceId(""); setFeatures("");
        fetchPlans();
      } else {
        alert("Failed to create plan");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-brand-navy">Manage Subscription Plans</h1>
        <Button onClick={() => setShowForm(!showForm)} className="bg-brand-navy hover:bg-brand-navy/90">
          <Plus className="w-4 h-4 mr-2" /> Add Plan
        </Button>
      </div>

      {showForm && (
        <Card className="border-brand-navy/10 shadow-sm">
          <CardHeader>
            <CardTitle>Create New Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Plan Name</label>
                  <Input value={name} onChange={e => setName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm font-medium">Monthly Price ($)</label>
                  <Input type="number" value={priceMonthly} onChange={e => setPriceMonthly(Number(e.target.value))} required />
                </div>
                <div>
                  <label className="text-sm font-medium">Stripe Price ID</label>
                  <Input value={stripePriceId} onChange={e => setStripePriceId(e.target.value)} required placeholder="price_1Nw..." />
                </div>
                <div>
                  <label className="text-sm font-medium">Features (comma separated)</label>
                  <Input value={features} onChange={e => setFeatures(e.target.value)} placeholder="FEATURED_JOBS, ADVANCED_SEARCH" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button type="submit">Create Plan</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div>
      ) : (
        <Card className="border-brand-navy/10 shadow-sm">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead>Plan Name</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stripe Price ID</TableHead>
                <TableHead>Features</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">No plans configured yet.</TableCell>
                </TableRow>
              ) : (
                plans.map(plan => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">{plan.name}</TableCell>
                    <TableCell>${plan.priceMonthly}/mo</TableCell>
                    <TableCell className="font-mono text-xs">{plan.stripePriceId}</TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {Array.isArray(plan.features) && plan.features.map((f: string, i: number) => (
                          <span key={i} className="bg-slate-100 px-2 py-1 rounded text-xs">{f}</span>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
