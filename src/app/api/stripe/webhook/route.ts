import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import Stripe from "stripe";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get("Stripe-Signature") as string;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error("Webhook Error:", error.message);
    return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;

  if (event.type === "checkout.session.completed") {
    const subscription = await stripe.subscriptions.retrieve(
      session.subscription as string
    );
    
    const userId = session.metadata?.userId;
    const plan = session.metadata?.plan || "PRO";

    if (!userId) {
      return new NextResponse("User ID missing in metadata", { status: 400 });
    }

    await db.subscription.upsert({
      where: { userId },
      update: {
        stripeId: subscription.customer as string,
        plan,
        status: subscription.status === "active" ? "ACTIVE" : "PAST_DUE",
      },
      create: {
        userId,
        stripeId: subscription.customer as string,
        plan,
        status: subscription.status === "active" ? "ACTIVE" : "PAST_DUE",
      },
    });
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;

    await db.subscription.updateMany({
      where: { stripeId: subscription.customer as string },
      data: {
        status: subscription.status === "active" ? "ACTIVE" : (subscription.status === "canceled" ? "CANCELED" : "PAST_DUE"),
      },
    });
  }

  return new NextResponse(null, { status: 200 });
}
