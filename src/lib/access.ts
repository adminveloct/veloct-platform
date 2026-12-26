import { prisma } from "@/lib/db";
import {
  expandDivisions,
  resolveGrants,
  type Access,
  type Grant,
} from "@/lib/rbac";

export async function loadAccess(userId: string): Promise<Access> {
  const [employee, assignments] = await Promise.all([
    prisma.employee.findUnique({
      where: { userId },
      select: {
        id: true,
        divisionId: true,
        projectMemberships: { select: { projectId: true } },
      },
    }),
    prisma.userRole.findMany({
      where: { userId },
      select: {
        divisionId: true,
        role: {
          select: {
            isActive: true,
            permissions: {
              select: { scope: true, permission: { select: { code: true } } },
            },
          },
        },
      },
    }),
  ]);

  const resolved = resolveGrants(assignments, employee?.divisionId ?? null);
  const needsDivisions = [...resolved.values()].some(
    (g) => g.divisionRoots.size,
  );
  // shortcut: memuat seluruh divisi tiap permintaan; cukup selama divisi hanya puluhan baris.
  const divisions = needsDivisions
    ? await prisma.division.findMany({ select: { id: true, parentId: true } })
    : [];

  const grants = new Map<string, Grant>();
  for (const [code, { scope, divisionRoots }] of resolved) {
    grants.set(code, {
      scope,
      divisionIds: expandDivisions(divisionRoots, divisions),
    });
  }

  return {
    userId,
    employeeId: employee?.id ?? null,
    grants,
    projectIds: new Set(employee?.projectMemberships.map((m) => m.projectId)),
  };
}
