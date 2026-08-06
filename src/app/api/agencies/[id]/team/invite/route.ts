import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { hasPermission } from "@/lib/rbac";
import crypto from "crypto";
// import { Resend } from "resend";

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['ADMIN', 'RECRUITER', 'HIRING_MANAGER', 'VIEWER']),
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: agencyId } = params;
    const body = await req.json();
    const result = inviteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid input", details: result.error.errors }, { status: 400 });
    }

    // RBAC: Check if user has MANAGE_TEAM permission for this agency
    const isAuthorized = await hasPermission(session.user.id, agencyId, 'MANAGE_TEAM');
    if (!isAuthorized) {
      return NextResponse.json({ error: "Forbidden: You do not have permission to manage this team." }, { status: 403 });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days

    // Store the invite details encoded in the identifier or a specific type
    // Since we need to store both email, role, and agencyId, we can serialize it into the identifier for now, or just use a token map
    // Better: We'll store it as type = "AGENCY_INVITE__{agencyId}__{role}"
    
    await prisma.verificationToken.create({
      data: {
        identifier: result.data.email,
        token: token,
        type: `AGENCY_INVITE__${agencyId}__${result.data.role}`,
        expiresAt,
      }
    });

    const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/team/accept?token=${token}`;

    // Send email using Resend
    // const resend = new Resend(process.env.RESEND_API_KEY);
    // await resend.emails.send({
    //   from: 'OnlyVAs <noreply@onlyvas.com>',
    //   to: result.data.email,
    //   subject: 'You have been invited to join an agency on OnlyVAs',
    //   html: `<p>Click here to accept the invitation: <a href="${inviteUrl}">${inviteUrl}</a></p>`
    // });
    
    console.log(`[DEV] Mock Email Sent to ${result.data.email} with link: ${inviteUrl}`);

    return NextResponse.json({ success: true, message: "Invitation sent." });
  } catch (error) {
    console.error("POST /api/agencies/[id]/team/invite error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
