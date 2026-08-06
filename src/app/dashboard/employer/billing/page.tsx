"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CreditCard, CheckCircle2, AlertCircle } from "lucide-react";
import { useSession } from "next-auth/react";

export default function BillingPage() {
  const { data: session } = useSession();
  const [subscription, setSubscription] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState<string | null>(null);

  const agencyId = session?.user?.agencyId; // Assuming session has agencyId

  useEffect(() => {
    if (!agencyId) return;

    Promise.all([
      fetch(`/api/agencies/${agencyId}/subscription`).then(res => res.json()),
      fetch(`/api/plans`).then(res => res.json())
    ])
    .then(([subData, plansData]) => {
      setSubscription(subData.subscription);
      setPlans(plansData);
    })
    .finally(() => setLoading(false));
  }, [agencyId]);

  const handleSubscribe = async (planId: string) => {
    if (!agencyId) return;
    setSubscribing(planId);
    try {
      const res = await fetch(`/api/agencies/${agencyId}/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Failed to initiate checkout");
        setSubscribing(null);
      }
    } catch (e) {
      console.error(e);
      setSubscribing(null);
    }
  };

  if (!agencyId) return <div className="p-8">Agency ID missing in session. Please ensure you are an agency owner.</div>;
  if (loading) return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-brand-navy">Billing & Subscriptions</h1>
      </div>

      <Card className="border-brand-navy/10 shadow-sm">
        <CardHeader className="bg-slate-50 border-b">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-brand-navy" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {subscription ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <h3 className="text-2xl font-bold text-brand-navy">{subscription.plan.name}</h3>
                <Badge variant={subscription.isActive ? "default" : "destructive"}>
                  {subscription.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                ${subscription.plan.priceMonthly}/month
              </p>
              <div className="text-sm">
                <strong>Next Billing Date / Period End:</strong>{" "}
                {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
              </div>

              {subscription.status === "PastDue" && (
                <div className="bg-red-50 text-red-700 p-4 rounded-md flex gap-2 items-start mt-4">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <p className="text-sm">Your payment failed or is past due. Please update your billing info to restore access to premium features.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-muted-foreground">
              <p>You are currently on the Free / Default plan. No active premium subscription.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-bold text-brand-navy mb-6">Available Plans</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isCurrent = subscription?.planId === plan.id;
            return (
              <Card key={plan.id} className={`border-brand-navy/10 flex flex-col ${isCurrent ? 'ring-2 ring-brand-navy' : ''}`}>
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <p className="text-3xl font-bold text-brand-navy mt-2">
                    ${plan.priceMonthly}<span className="text-sm font-normal text-muted-foreground">/mo</span>
                  </p>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between pt-0">
                  <ul className="space-y-3 mb-6">
                    {Array.isArray(plan.features) && plan.features.map((f: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                        {f.replace(/_/g, ' ')}
                      </li>
                    ))}
                  </ul>

                  {isCurrent ? (
                    <Button disabled className="w-full" variant="outline">Current Plan</Button>
                  ) : (
                    <Button 
                      onClick={() => handleSubscribe(plan.id)}
                      disabled={subscribing !== null}
                      className="w-full bg-brand-navy hover:bg-brand-navy/90"
                    >
                      {subscribing === plan.id ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : "Subscribe"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
