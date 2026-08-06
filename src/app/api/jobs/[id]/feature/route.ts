import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_123", {
  apiVersion: "2024-04-10" as any,
});

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { tier, durationDays } = await req.json();

    if (!tier || !durationDays) {
      return NextResponse.json({ error: "Tier and duration required" }, { status: 400 });
    }

    // Get the job
    const job = await prisma.job.findUnique({
      where: { id: params.id }
    });

    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Check permissions
    const isAuthorized = await hasPermission(session.user.id, job.agencyId, 'POST_JOB');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if already featured and active
    const existingFeature = await prisma.featuredJob.findFirst({
      where: {
        jobId: job.id,
        active: true
      }
    });

    if (existingFeature) {
      return NextResponse.json({ error: "Job is already actively featured." }, { status: 400 });
    }

    // Determine price (e.g., $10 / day for standard, $20 / day for premium)
    const pricePerDay = tier === "PREMIUM" ? 20 : 10;
    const totalAmount = pricePerDay * durationDays;

    // Create the FeaturedJob record as pending
    const featuredJob = await prisma.featuredJob.upsert({
      where: { jobId: job.id },
      create: {
        jobId: job.id,
        agencyId: job.agencyId,
        tier,
        paymentAmount: totalAmount,
        paymentStatus: "PENDING",
        active: false,
      },
      update: {
        tier,
        paymentAmount: totalAmount,
        paymentStatus: "PENDING",
        active: false,
      }
    });

    // Create Stripe Checkout Session
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    
    const checkoutSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Feature Job: ${job.title} (${tier})`,
              description: `Feature this job for ${durationDays} days.`
            },
            unit_amount: totalAmount * 100, // in cents
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${origin}/dashboard/employer/jobs/${job.id}?featured=success`,
      cancel_url: `${origin}/dashboard/employer/jobs/${job.id}?featured=cancelled`,
      metadata: {
        type: "job_feature",
        featuredJobId: featuredJob.id,
        durationDays: durationDays.toString(),
      },
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error) {
    console.error("POST /api/jobs/[id]/feature error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
