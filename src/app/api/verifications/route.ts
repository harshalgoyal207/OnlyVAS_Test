import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verificationProvider } from "@/lib/verification/provider";
import { z } from "zod";

const submitSchema = z.object({
  subjectType: z.enum(["WORKER", "AGENCY"]),
  subjectId: z.string().min(1),
  documentUrl: z.string().url("Must provide a valid document URL"),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = submitSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    const { subjectType, subjectId, documentUrl } = result.data;

    // Authorization check
    if (subjectType === "WORKER" && subjectId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden: You can only verify your own account" }, { status: 403 });
    }

    if (subjectType === "AGENCY") {
      // Must be owner or admin of the agency
      const membership = await prisma.agencyMember.findUnique({
        where: { userId_agencyId: { userId: session.user.id, agencyId: subjectId } },
      });
      if (!membership || !["OWNER", "ADMIN"].includes(membership.role)) {
        return NextResponse.json({ error: "Forbidden: Not authorized to verify this agency" }, { status: 403 });
      }
    }

    // Call Provider to submit docs
    const { providerRef } = await verificationProvider.submit(subjectId, documentUrl);

    // Create Verification Record
    const verification = await prisma.verification.create({
      data: {
        subjectType,
        subjectId,
        status: "PENDING",
        documentUrl,
        providerRef,
        submittedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, verification });
  } catch (error) {
    console.error("POST /api/verifications error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
