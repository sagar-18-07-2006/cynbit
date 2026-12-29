import { and, asc, count, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { applications, bitElevatePaths, roles, users } from './schema.ts';
import type { ApplicationRecord, BitElevatePathItem, RoleItem } from '../types.ts';

function handleDbError(context: string, error: unknown): never {
  console.error(`Database error (${context}):`, error);
  throw new Error('Unable to access data right now. Please try again.', { cause: error });
}

export async function getOrCreateUser(uid: string, email: string, displayName = '') {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, displayName: displayName || email.split('@')[0] || '' },
      })
      .returning();
    return result[0];
  } catch (error) {
    handleDbError('getOrCreateUser', error);
  }
}

export async function getAllPaths(): Promise<BitElevatePathItem[]> {
  try {
    const pathRows = await db
      .select()
      .from(bitElevatePaths)
      .orderBy(asc(bitElevatePaths.id));

    const roleRows = await db
      .select({
        id: roles.id,
        slug: roles.slug,
        title: roles.title,
        department: roles.department,
        type: roles.type,
        location: roles.location,
        bitElevateId: roles.bitElevateId,
      })
      .from(roles)
      .orderBy(asc(roles.id));

    return pathRows.map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      skills: p.skills,
      durationWeeks: p.durationWeeks,
      level: p.level,
      imageUrl: p.imageUrl,
      createdAt: p.createdAt.toISOString(),
      roles: roleRows
        .filter((r) => r.bitElevateId === p.id)
        .map(({ bitElevateId: _omit, ...rest }) => rest),
    }));
  } catch (error) {
    handleDbError('getAllPaths', error);
  }
}

export async function getAllRoles(): Promise<RoleItem[]> {
  try {
    const rows = await db
      .select({
        role: roles,
        path: bitElevatePaths,
      })
      .from(roles)
      .leftJoin(bitElevatePaths, eq(roles.bitElevateId, bitElevatePaths.id))
      .orderBy(asc(roles.id));

    return rows.map(({ role, path }) => ({
      id: role.id,
      slug: role.slug,
      title: role.title,
      department: role.department,
      type: role.type,
      experience: role.experience,
      location: role.location,
      summary: role.summary,
      responsibilities: role.responsibilities,
      skills: role.skills,
      bitElevatePath: path
        ? {
            id: path.id,
            slug: path.slug,
            title: path.title,
            summary: path.summary,
            skills: path.skills,
            durationWeeks: path.durationWeeks,
            level: path.level,
            imageUrl: path.imageUrl,
          }
        : null,
      createdAt: role.createdAt.toISOString(),
    }));
  } catch (error) {
    handleDbError('getAllRoles', error);
  }
}

export async function getRoleBySlug(slug: string): Promise<RoleItem | null> {
  try {
    const rows = await db
      .select({
        role: roles,
        path: bitElevatePaths,
      })
      .from(roles)
      .leftJoin(bitElevatePaths, eq(roles.bitElevateId, bitElevatePaths.id))
      .where(eq(roles.slug, slug))
      .limit(1);

    if (rows.length === 0) return null;
    const { role, path } = rows[0];
    return {
      id: role.id,
      slug: role.slug,
      title: role.title,
      department: role.department,
      type: role.type,
      experience: role.experience,
      location: role.location,
      summary: role.summary,
      responsibilities: role.responsibilities,
      skills: role.skills,
      bitElevatePath: path
        ? {
            id: path.id,
            slug: path.slug,
            title: path.title,
            summary: path.summary,
            skills: path.skills,
            durationWeeks: path.durationWeeks,
            level: path.level,
            imageUrl: path.imageUrl,
          }
        : null,
      createdAt: role.createdAt.toISOString(),
    };
  } catch (error) {
    handleDbError('getRoleBySlug', error);
  }
}

export async function getMatchedRoles(
  skills: string[],
  preferredType: 'ALL' | 'Full-Time' | 'Internship',
): Promise<RoleItem[]> {
  const all = await getAllRoles();
  const normalizedInput = new Set(skills.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const filtered =
    preferredType === 'ALL' ? all : all.filter((role) => role.type === preferredType);

  return filtered
    .map((role) => {
      const matchedSkills = role.skills.filter((s) => normalizedInput.has(s.toLowerCase()));
      const missingSkills = role.skills.filter((s) => !normalizedInput.has(s.toLowerCase()));
      const matchScore = Math.round(
        (matchedSkills.length / Math.max(role.skills.length, 1)) * 100,
      );
      return {
        ...role,
        matchedSkills,
        missingSkills,
        matchScore,
      };
    })
    .sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
}

export async function getApplicationCount(): Promise<number> {
  try {
    const result = await db.select({ value: count() }).from(applications);
    return Number(result[0]?.value ?? 0);
  } catch (error) {
    handleDbError('getApplicationCount', error);
  }
}

export async function createApplicationForUser(params: {
  uid: string;
  userEmail: string;
  displayName: string;
  roleId: number;
  fullName: string;
  email: string;
  portfolioUrl: string;
  githubUrl: string | null;
  experience: string;
  note: string;
}): Promise<{ application: ApplicationRecord; roleTitle: string }> {
  try {
    const user = await getOrCreateUser(params.uid, params.userEmail, params.displayName);

    const roleRows = await db
      .select()
      .from(roles)
      .where(eq(roles.id, params.roleId))
      .limit(1);

    if (roleRows.length === 0) {
      throw new Error('ROLE_NOT_FOUND');
    }

    const role = roleRows[0];
    const [inserted] = await db
      .insert(applications)
      .values({
        userId: user.id,
        roleId: role.id,
        fullName: params.fullName,
        email: params.email,
        portfolioUrl: params.portfolioUrl,
        githubUrl: params.githubUrl,
        experience: params.experience,
        note: params.note,
        status: 'RECEIVED',
      })
      .returning();

    return {
      roleTitle: role.title,
      application: {
        id: inserted.id,
        roleId: role.id,
        roleSlug: role.slug,
        roleTitle: role.title,
        roleDepartment: role.department,
        roleLocation: role.location,
        fullName: inserted.fullName,
        email: inserted.email,
        portfolioUrl: inserted.portfolioUrl,
        githubUrl: inserted.githubUrl,
        experience: inserted.experience,
        note: inserted.note,
        status: inserted.status,
        createdAt: inserted.createdAt.toISOString(),
      },
    };
  } catch (error) {
    if (error instanceof Error && error.message === 'ROLE_NOT_FOUND') {
      throw error;
    }
    handleDbError('createApplicationForUser', error);
  }
}

export async function getApplicationsForFirebaseUid(uid: string): Promise<ApplicationRecord[]> {
  try {
    const rows = await db
      .select({
        app: applications,
        role: roles,
      })
      .from(applications)
      .innerJoin(users, eq(applications.userId, users.id))
      .innerJoin(roles, eq(applications.roleId, roles.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(applications.createdAt));

    return rows.map(({ app, role }) => ({
      id: app.id,
      roleId: role.id,
      roleSlug: role.slug,
      roleTitle: role.title,
      roleDepartment: role.department,
      roleLocation: role.location,
      fullName: app.fullName,
      email: app.email,
      portfolioUrl: app.portfolioUrl,
      githubUrl: app.githubUrl,
      experience: app.experience,
      note: app.note,
      status: app.status,
      createdAt: app.createdAt.toISOString(),
    }));
  } catch (error) {
    handleDbError('getApplicationsForFirebaseUid', error);
  }
}

export async function deleteApplicationForFirebaseUid(
  uid: string,
  applicationId: number,
): Promise<boolean> {
  try {
    const userRows = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    if (userRows.length === 0) return false;

    const deleted = await db
      .delete(applications)
      .where(and(eq(applications.id, applicationId), eq(applications.userId, userRows[0].id)))
      .returning({ id: applications.id });

    return deleted.length > 0;
  } catch (error) {
    handleDbError('deleteApplicationForFirebaseUid', error);
  }
}
