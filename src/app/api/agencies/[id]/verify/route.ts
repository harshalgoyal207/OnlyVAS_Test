import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { hasPermission } from "@/lib/rbac";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;

    // RBAC: Check if the user is authorized to manage this agency
    const isAuthorized = await hasPermission(session.user.id, id, 'MANAGE_AGENCY');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to verify this agency." }, { status: 403 });
    }

    // Usually there would be some form data to submit here (documents, etc.)
    // For now, we simply update the status to PENDING
    const updatedAgency = await prisma.agency.update({
      where: { id },
      data: {
        verificationStatus: "PENDING"
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: "Verification requested successfully.",
      agency: updatedAgency 
    });
  } catch (error) {
    console.error("POST /api/agencies/[id]/verify error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
