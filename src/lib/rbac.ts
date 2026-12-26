export const SCOPES = ["own", "project", "division", "all"] as const;
export type Scope = (typeof SCOPES)[number];

export interface RoleAssignment {
  divisionId: string | null;
  role: {
    isActive: boolean;
    permissions: { scope: Scope; permission: { code: string } }[];
  };
}

export interface Grant {
  scope: Scope;
  divisionIds: Set<string>;
}

export interface Access {
  userId: string;
  employeeId: string | null;
  grants: Map<string, Grant>;
  projectIds: Set<string>;
}

export interface Target {
  employeeId?: string | null;
  divisionId?: string | null;
  projectId?: string | null;
}

// shortcut: project dan division dianggap berurutan, padahal tidak sebanding; perbaiki sebelum CRM memakai keduanya.
const rank = (scope: Scope) => SCOPES.indexOf(scope);

// Scope terluas dari semua peran menang; cakupan divisi memakai divisi pada user_role, atau divisi karyawan bila kosong.
export function resolveGrants(
  assignments: RoleAssignment[],
  employeeDivisionId: string | null,
): Map<string, { scope: Scope; divisionRoots: Set<string> }> {
  const grants = new Map<
    string,
    { scope: Scope; divisionRoots: Set<string> }
  >();
  for (const { divisionId, role } of assignments) {
    if (!role.isActive) continue;
    for (const { scope, permission } of role.permissions) {
      const current = grants.get(permission.code);
      if (!current || rank(scope) > rank(current.scope)) {
        grants.set(permission.code, { scope, divisionRoots: new Set() });
      }
      const grant = grants.get(permission.code)!;
      const root = divisionId ?? employeeDivisionId;
      if (scope === "division" && grant.scope === "division" && root) {
        grant.divisionRoots.add(root);
      }
    }
  }
  return grants;
}

export function expandDivisions(
  roots: Iterable<string>,
  divisions: { id: string; parentId: string | null }[],
): Set<string> {
  const children = new Map<string, string[]>();
  for (const { id, parentId } of divisions) {
    if (parentId)
      children.set(parentId, [...(children.get(parentId) ?? []), id]);
  }
  const result = new Set<string>();
  const stack = [...roots];
  while (stack.length) {
    const id = stack.pop()!;
    if (result.has(id)) continue;
    result.add(id);
    stack.push(...(children.get(id) ?? []));
  }
  return result;
}

export function can(access: Access, code: string, target?: Target): boolean {
  const grant = access.grants.get(code);
  if (!grant) return false;
  if (!target) return true;
  const isSelf = !!access.employeeId && target.employeeId === access.employeeId;
  // F-I-16: tidak ada yang boleh menyetujui pengajuannya sendiri, apa pun cakupannya.
  if (isSelf && code.endsWith(".approve")) return false;
  if (grant.scope === "all") return true;
  if (isSelf && (grant.scope === "own" || code.endsWith(".read"))) return true;
  if (grant.scope === "division") {
    return !!target.divisionId && grant.divisionIds.has(target.divisionId);
  }
  if (grant.scope === "project") {
    return !!target.projectId && access.projectIds.has(target.projectId);
  }
  return false;
}
