import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/lib/admin";
import { revalidateTag } from "next/cache";

export async function PATCH(req: NextRequest, { params }: { params: { key: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const flagKey = params.key;
    const body = await req.json();
    const { enabled } = body;

    if (typeof enabled !== 'boolean') {
      return NextResponse.json({ error: "enabled must be a boolean" }, { status: 400 });
    }

    const featureFlag = await prisma.featureFlag.upsert({
      where: { key: flagKey },
      update: { 
        enabled,
        updatedBy: session.user.id
      },
      create: {
        key: flagKey,
        enabled,
        updatedBy: session.user.id
      }
    });

    await logAdminAction(
      session.user.id,
      "TOGGLE_FEATURE_FLAG",
      "FEATURE_FLAG",
      featureFlag.id,
      { key: flagKey, newEnabledState: enabled }
    );
    
    // Invalidate the cache for this specific feature flag
    revalidateTag(`feature-flag-${flagKey}`);

    return NextResponse.json({ success: true, featureFlag });
  } catch (error) {
    console.error("Update feature flag error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
