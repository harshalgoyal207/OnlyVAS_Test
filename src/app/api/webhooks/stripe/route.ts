import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_dummy", {
  apiVersion: "2024-12-18.acacia" as any
});

const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const sig = req.headers.get("stripe-signature");

    if (!sig || !endpointSecret) {
      return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, sig, endpointSecret);
    } catch (err: any) {
      console.error(`Webhook Error: ${err.message}`);
      return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    // Idempotency check: Deduplicate using StripeEvent table
    const existingEvent = await prisma.stripeEvent.findUnique({
      where: { stripeEventId: event.id }
    });

    if (existingEvent) {
      console.log(`Event ${event.id} already processed.`);
      return NextResponse.json({ received: true });
    }

    // Save event to prevent duplicates
    await prisma.stripeEvent.create({
      data: { stripeEventId: event.id }
    });

    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === "subscription") {
          const agencyId = session.metadata?.agencyId;
          const planId = session.metadata?.planId;
          if (agencyId && planId && session.subscription && session.customer) {
            const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
            
            await prisma.subscription.upsert({
              where: { agencyId },
              update: {
                planId,
                status: subscription.status === "active" ? "Active" : subscription.status === "trialing" ? "Trialing" : "PastDue",
                stripeSubscriptionId: subscription.id,
                currentPeriodEnd: new Date(subscription.current_period_end * 1000)
              },
              create: {
                agencyId,
                planId,
                status: subscription.status === "active" ? "Active" : subscription.status === "trialing" ? "Trialing" : "PastDue",
                stripeCustomerId: session.customer as string,
                stripeSubscriptionId: subscription.id,
                currentPeriodEnd: new Date(subscription.current_period_end * 1000)
              }
            });
          }
        } else if (session.mode === "payment" && session.metadata?.type === "job_feature") {
          const featuredJobId = session.metadata.featuredJobId;
          const durationDays = parseInt(session.metadata.durationDays || "0", 10);
          
          if (featuredJobId && durationDays > 0) {
            const startAt = new Date();
            const endAt = new Date();
            endAt.setDate(endAt.getDate() + durationDays);
            
            await prisma.featuredJob.update({
              where: { id: featuredJobId },
              data: {
                paymentStatus: "PAID",
                active: true,
                startAt,
                endAt,
                stripePaymentIntentId: session.payment_intent as string
              }
            });
          }
        }
        break;
      }
      
      case "invoice.paid": {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          const subscriptionId = invoice.subscription as string;
          const stripeSub = await stripe.subscriptions.retrieve(subscriptionId);
          
          await prisma.subscription.update({
            where: { stripeSubscriptionId: subscriptionId },
            data: {
              status: stripeSub.status === "active" ? "Active" : "Trialing",
              currentPeriodEnd: new Date(stripeSub.current_period_end * 1000)
            }
          });
        }
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as Stripe.Invoice;
        if (invoice.subscription) {
          const subscriptionId = invoice.subscription as string;
          
          const dbSub = await prisma.subscription.update({
            where: { stripeSubscriptionId: subscriptionId },
            data: { status: "PastDue" },
            include: { agency: true }
          });

          // Send notification to agency owner
          await prisma.notification.create({
            data: {
              userId: dbSub.agency.ownerId,
              type: "BILLING",
              title: "Payment Failed",
              body: "Your recent subscription payment failed. Please update your billing info.",
              readAt: null
            }
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.update({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: subscription.status === "active" ? "Active" : 
                    subscription.status === "trialing" ? "Trialing" : 
                    subscription.status === "past_due" ? "PastDue" : 
                    subscription.status === "canceled" ? "Canceled" : "PastDue",
            currentPeriodEnd: new Date(subscription.current_period_end * 1000)
          }
        });
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        await prisma.subscription.update({
          where: { stripeSubscriptionId: subscription.id },
          data: {
            status: "Canceled",
            currentPeriodEnd: new Date(subscription.current_period_end * 1000)
          }
        });
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error("Webhook processing error:", error.message);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
