"use server";

import { auth } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";

export async function createCheckoutSession(priceId: string, plan: string) {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    return { error: "Unauthorized" };
  }

  try {
    const stripeSession = await stripe.checkout.sessions.create({
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/employer/settings/billing?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
      payment_method_types: ["card"],
      mode: "subscription",
      billing_address_collection: "auto",
      customer_email: session.user.email!,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      metadata: {
        userId: session.user.id,
        plan,
      },
    });

    return { url: stripeSession.url };
  } catch (error) {
    console.error("Error creating stripe checkout session", error);
    return { error: "Failed to create checkout session" };
  }
}

export async function createCustomerPortalSession() {
  const session = await auth();

  if (!session || session.user.role !== "EMPLOYER") {
    return { error: "Unauthorized" };
  }

  try {
    const subscription = await db.subscription.findUnique({
      where: { userId: session.user.id }
    });

    if (!subscription || !subscription.stripeId) {
      return { error: "No active subscription found." };
    }

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeId,
      return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/employer/settings/billing`,
    });

    return { url: portalSession.url };
  } catch (error) {
    console.error("Error creating customer portal session", error);
    return { error: "Failed to open customer portal" };
  }
}
