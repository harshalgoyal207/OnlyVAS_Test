import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { token: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { token } = params;

    const verificationToken = await prisma.verificationToken.findUnique({
      where: { token }
    });

    if (!verificationToken) {
      return NextResponse.json({ error: "Invalid or expired token" }, { status: 400 });
    }

    if (verificationToken.expiresAt < new Date()) {
      return NextResponse.json({ error: "Token has expired" }, { status: 400 });
    }

    if (verificationToken.usedAt) {
      return NextResponse.json({ error: "Token already used" }, { status: 400 });
    }

    // Type is encoded as AGENCY_INVITE__{agencyId}__{role}
    const [invitePrefix, agencyId, role] = verificationToken.type.split('__');

    if (invitePrefix !== 'AGENCY_INVITE' || !agencyId || !role) {
      return NextResponse.json({ error: "Invalid token type" }, { status: 400 });
    }

    // Verify the logged-in user matches the invited email, or allow any logged in user?
    // Let's ensure the session email matches the invited email
    if (session.user.email !== verificationToken.identifier) {
      return NextResponse.json({ error: "This invitation was sent to a different email address." }, { status: 403 });
    }

    // Upsert the AgencyMember
    await prisma.agencyMember.upsert({
      where: {
        userId_agencyId: {
          userId: session.user.id,
          agencyId: agencyId,
        }
      },
      update: {
        role: role,
        status: 'ACTIVE',
        acceptedAt: new Date(),
      },
      create: {
        userId: session.user.id,
        agencyId: agencyId,
        role: role,
        status: 'ACTIVE',
        acceptedAt: new Date(),
      }
    });

    // Mark token as used
    await prisma.verificationToken.update({
      where: { id: verificationToken.id },
      data: { usedAt: new Date() }
    });

    return NextResponse.json({ success: true, message: "Invitation accepted." });
  } catch (error) {
    console.error("POST /api/team/accept/[token] error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
