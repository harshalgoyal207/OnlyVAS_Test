import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logAdminAction } from "@/lib/admin";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const targetUserId = params.id;

    const user = await prisma.user.update({
      where: { id: targetUserId },
      data: { status: "ACTIVE" }
    });

    await logAdminAction(
      session.user.id,
      "UNSUSPEND_USER",
      "USER",
      targetUserId,
      { previousStatus: "SUSPENDED", newStatus: "ACTIVE", email: user.email }
    );

    return NextResponse.json({ success: true, user: { id: user.id, status: user.status } });
  } catch (error) {
    console.error("Unsuspend user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
