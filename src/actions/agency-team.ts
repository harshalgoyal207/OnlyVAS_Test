"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { z } from "zod";
import crypto from "crypto";

export async function getAgencyTeam() {
  const session = await auth();
  if (!session || session.user.role !== "EMPLOYER") return null;

  return await db.agencyMember.findMany({
    where: { agencyId: session.user.id },
    include: { user: true }
  });
}

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["ADMIN", "RECRUITER", "HIRING_MANAGER", "VIEWER"]),
});

export async function inviteTeamMember(formData: FormData) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "EMPLOYER") return { success: false, error: "Unauthorized" };

    const data = Object.fromEntries(formData.entries());
    const validatedData = inviteSchema.parse(data);

    // See if the user exists
    let targetUser = await db.user.findUnique({
      where: { email: validatedData.email }
    });

    if (!targetUser) {
      // Create a pending user placeholder
      targetUser = await db.user.create({
        data: {
          email: validatedData.email,
          role: "EMPLOYER",
          name: "Pending Invite",
        }
      });
      // In a real app, we would send an invite email here with a secure token to claim this account
    } else {
      // Check if they are already in the agency
      const existingMember = await db.agencyMember.findUnique({
        where: {
          userId_agencyId: {
            userId: targetUser.id,
            agencyId: session.user.id
          }
        }
      });
      if (existingMember) {
        return { success: false, error: "User is already on your team" };
      }
    }

    await db.agencyMember.create({
      data: {
        userId: targetUser.id,
        agencyId: session.user.id,
        role: validatedData.role,
      }
    });

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.errors[0].message };
    }
    return { success: false, error: "Failed to invite team member" };
  }
}

export async function removeTeamMember(userId: string) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "EMPLOYER") return { success: false, error: "Unauthorized" };

    await db.agencyMember.delete({
      where: {
        userId_agencyId: {
          userId,
          agencyId: session.user.id
        }
      }
    });

    return { success: true };
  } catch (error) {
    return { success: false, error: "Failed to remove team member" };
  }
}
