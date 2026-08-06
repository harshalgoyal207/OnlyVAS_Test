import { prisma } from "@/lib/prisma";

export type Role = 'OWNER' | 'ADMIN' | 'RECRUITER' | 'HIRING_MANAGER' | 'VIEWER';

export type Action = 
  | 'MANAGE_AGENCY' // edit agency profile, request verification
  | 'MANAGE_TEAM' // invite/remove team members, change roles
  | 'POST_JOB'
  | 'EDIT_JOB'
  | 'DELETE_JOB'
  | 'INVITE_WORKER'
  | 'VIEW_PIPELINE'
  | 'MANAGE_BILLING';

const ROLE_PERMISSIONS: Record<Role, Action[]> = {
  OWNER: [
    'MANAGE_AGENCY', 'MANAGE_TEAM', 'POST_JOB', 'EDIT_JOB', 'DELETE_JOB', 
    'INVITE_WORKER', 'VIEW_PIPELINE', 'MANAGE_BILLING'
  ],
  ADMIN: [
    'MANAGE_AGENCY', 'MANAGE_TEAM', 'POST_JOB', 'EDIT_JOB', 'DELETE_JOB', 
    'INVITE_WORKER', 'VIEW_PIPELINE'
  ],
  RECRUITER: [
    'POST_JOB', 'EDIT_JOB', 'INVITE_WORKER', 'VIEW_PIPELINE'
  ],
  HIRING_MANAGER: [
    'INVITE_WORKER', 'VIEW_PIPELINE'
  ],
  VIEWER: [
    'VIEW_PIPELINE'
  ],
};

/**
 * Validates if a user has permission to perform an action on a specific agency.
 * @param userId - The ID of the authenticated user
 * @param agencyId - The ID of the agency context
 * @param action - The action they are attempting to perform
 * @returns boolean indicating if they are permitted
 */
export async function hasPermission(userId: string, agencyId: string, action: Action): Promise<boolean> {
  // First, check if they are the direct owner of the agency
  const agency = await prisma.agency.findUnique({
    where: { id: agencyId },
    select: { ownerId: true }
  });

  if (!agency) return false;
  
  if (agency.ownerId === userId) {
    // Owner inherently has all permissions for their own agency
    return ROLE_PERMISSIONS['OWNER'].includes(action);
  }

  // Check if they are an active team member
  const member = await prisma.agencyMember.findUnique({
    where: {
      userId_agencyId: {
        userId,
        agencyId,
      }
    }
  });

  if (!member || member.status !== 'ACTIVE') {
    return false;
  }

  // Ensure their role is valid and check permissions
  const role = member.role as Role;
  if (!ROLE_PERMISSIONS[role]) return false;

  return ROLE_PERMISSIONS[role].includes(action);
}

/**
 * Returns the maximum role level of a user for a given agency.
 * Returns null if they have no active access.
 */
export async function getAgencyRole(userId: string, agencyId: string): Promise<Role | null> {
  const agency = await prisma.agency.findUnique({
    where: { id: agencyId },
    select: { ownerId: true }
  });

  if (agency?.ownerId === userId) return 'OWNER';

  const member = await prisma.agencyMember.findUnique({
    where: {
      userId_agencyId: {
        userId,
        agencyId,
      }
    }
  });

  if (member?.status === 'ACTIVE') {
    return member.role as Role;
  }

  return null;
}
