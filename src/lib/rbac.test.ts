import { describe, expect, it } from "vitest";
import {
  can,
  expandDivisions,
  resolveGrants,
  type Access,
  type RoleAssignment,
  type Scope,
} from "./rbac";

function role(
  perms: [string, Scope][],
  divisionId: string | null = null,
  isActive = true,
): RoleAssignment {
  return {
    divisionId,
    role: {
      isActive,
      permissions: perms.map(([code, scope]) => ({
        scope,
        permission: { code },
      })),
    },
  };
}

function access(
  grants: [string, Scope, string[]?][],
  extra: Partial<Access> = {},
): Access {
  return {
    userId: "u1",
    employeeId: "e1",
    projectIds: new Set(),
    grants: new Map(
      grants.map(([code, scope, divs]) => [
        code,
        { scope, divisionIds: new Set(divs ?? []) },
      ]),
    ),
    ...extra,
  };
}

describe("resolveGrants", () => {
  it("keeps the broadest scope across roles", () => {
    const grants = resolveGrants(
      [role([["leave.read", "own"]]), role([["leave.read", "division"]], "d1")],
      null,
    );
    expect(grants.get("leave.read")).toEqual({
      scope: "division",
      divisionRoots: new Set(["d1"]),
    });
  });

  it("ignores inactive roles", () => {
    const grants = resolveGrants(
      [role([["role.manage", "all"]], null, false)],
      null,
    );
    expect(grants.has("role.manage")).toBe(false);
  });

  it("falls back to the employee division when the role has none", () => {
    const grants = resolveGrants([role([["leave.approve", "division"]])], "d9");
    expect(grants.get("leave.approve")?.divisionRoots).toEqual(new Set(["d9"]));
  });

  it("collects division roots from several assignments of the same role", () => {
    const perms: [string, Scope][] = [["leave.approve", "division"]];
    const grants = resolveGrants([role(perms, "d1"), role(perms, "d2")], null);
    expect(grants.get("leave.approve")?.divisionRoots).toEqual(
      new Set(["d1", "d2"]),
    );
  });
});

describe("expandDivisions", () => {
  it("includes every sub-division", () => {
    const divisions = [
      { id: "root", parentId: null },
      { id: "a", parentId: "root" },
      { id: "a1", parentId: "a" },
      { id: "b", parentId: null },
    ];
    expect(expandDivisions(["a"], divisions)).toEqual(new Set(["a", "a1"]));
    expect(expandDivisions(["root"], divisions)).toEqual(
      new Set(["root", "a", "a1"]),
    );
  });
});

describe("can", () => {
  it("denies a permission the user does not hold", () => {
    expect(can(access([]), "role.manage")).toBe(false);
  });

  it("allows any target with scope all", () => {
    expect(
      can(access([["employee.read", "all"]]), "employee.read", {
        employeeId: "x",
      }),
    ).toBe(true);
  });

  it("limits scope own to the user's own data", () => {
    const a = access([["leave.read", "own"]]);
    expect(can(a, "leave.read", { employeeId: "e1" })).toBe(true);
    expect(can(a, "leave.read", { employeeId: "e2" })).toBe(false);
  });

  it("limits scope division to the expanded divisions", () => {
    const a = access([["leave.approve", "division", ["d1", "d1a"]]]);
    expect(
      can(a, "leave.approve", { employeeId: "e2", divisionId: "d1a" }),
    ).toBe(true);
    expect(
      can(a, "leave.approve", { employeeId: "e2", divisionId: "d2" }),
    ).toBe(false);
  });

  it("limits scope project to the user's projects", () => {
    const a = access([["client.read", "project"]], {
      projectIds: new Set(["p1"]),
    });
    expect(can(a, "client.read", { projectId: "p1" })).toBe(true);
    expect(can(a, "client.read", { projectId: "p2" })).toBe(false);
  });

  it("never lets a user approve their own request (F-I-16)", () => {
    const self = { employeeId: "e1", divisionId: "d1" };
    expect(
      can(
        access([["leave.approve", "division", ["d1"]]]),
        "leave.approve",
        self,
      ),
    ).toBe(false);
    expect(can(access([["leave.approve", "all"]]), "leave.approve", self)).toBe(
      false,
    );
    expect(
      can(
        access([["attendance.correction.approve", "all"]]),
        "attendance.correction.approve",
        self,
      ),
    ).toBe(false);
    expect(
      can(access([["leave.approve", "division", ["d1"]]]), "leave.approve", {
        employeeId: "e2",
        divisionId: "d1",
      }),
    ).toBe(true);
  });

  it("allows own data for scope own and read permissions only", () => {
    const self = { employeeId: "e1" };
    expect(
      can(access([["daily_report.write", "own"]]), "daily_report.write", self),
    ).toBe(true);
    expect(
      can(access([["employee.read", "project"]]), "employee.read", self),
    ).toBe(true);
    expect(can(access([["task.manage", "project"]]), "task.manage", self)).toBe(
      false,
    );
  });
});
