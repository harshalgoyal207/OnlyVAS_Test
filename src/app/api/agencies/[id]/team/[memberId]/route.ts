import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { hasPermission } from "@/lib/rbac";

const updateRoleSchema = z.object({
  role: z.enum(['ADMIN', 'RECRUITER', 'HIRING_MANAGER', 'VIEWER']),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string, memberId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: agencyId, memberId } = params;
    
    // RBAC: Check if user has MANAGE_TEAM permission for this agency
    const isAuthorized = await hasPermission(session.user.id, agencyId, 'MANAGE_TEAM');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to manage this team." }, { status: 403 });
    }

    const body = await req.json();
    const result = updateRoleSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    // Don't allow changing the owner's role through this endpoint
    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      select: { ownerId: true }
    });

    const memberToUpdate = await prisma.agencyMember.findUnique({
      where: { id: memberId }
    });

    if (!memberToUpdate || memberToUpdate.agencyId !== agencyId) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    if (memberToUpdate.userId === agency?.ownerId) {
      return NextResponse.json({ error: "Cannot change the role of the agency owner" }, { status: 400 });
    }

    const updatedMember = await prisma.agencyMember.update({
      where: { id: memberId },
      data: { role: result.data.role }
    });

    return NextResponse.json(updatedMember);
  } catch (error) {
    console.error("PATCH /api/agencies/[id]/team/[memberId] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string, memberId: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: agencyId, memberId } = params;

    // RBAC: Check if user has MANAGE_TEAM permission for this agency
    const isAuthorized = await hasPermission(session.user.id, agencyId, 'MANAGE_TEAM');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to manage this team." }, { status: 403 });
    }

    const agency = await prisma.agency.findUnique({
      where: { id: agencyId },
      select: { ownerId: true }
    });

    const memberToDelete = await prisma.agencyMember.findUnique({
      where: { id: memberId }
    });

    if (!memberToDelete || memberToDelete.agencyId !== agencyId) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    if (memberToDelete.userId === agency?.ownerId) {
      return NextResponse.json({ error: "Cannot remove the agency owner" }, { status: 400 });
    }

    await prisma.agencyMember.update({
      where: { id: memberId },
      data: { status: 'REMOVED' }
    });
    // Or hard delete: await prisma.agencyMember.delete({ where: { id: memberId } });

    return NextResponse.json({ success: true, message: "Member removed" });
  } catch (error) {
    console.error("DELETE /api/agencies/[id]/team/[memberId] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
