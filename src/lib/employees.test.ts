import { describe, expect, it } from "vitest";
import { readableEmployees } from "./employees";
import type { Access, Scope } from "./rbac";

function access(
  scope: Scope | null,
  divisionIds: string[] = [],
  employeeId: string | null = "e1",
): Access {
  return {
    userId: "u1",
    employeeId,
    projectIds: new Set(),
    grants: new Map(
      scope
        ? [["employee.read", { scope, divisionIds: new Set(divisionIds) }]]
        : [],
    ),
  };
}

describe("readableEmployees", () => {
  it("does not filter for scope all", () => {
    expect(readableEmployees(access("all"))).toEqual({});
  });

  it("limits scope own to the user's own record", () => {
    expect(readableEmployees(access("own"))).toEqual({ OR: [{ id: "e1" }] });
  });

  it("limits scope division to the granted divisions and own record", () => {
    expect(readableEmployees(access("division", ["d1", "d1a"]))).toEqual({
      OR: [{ id: "e1" }, { divisionId: { in: ["d1", "d1a"] } }],
    });
  });

  it("matches nothing without a grant or without employee data", () => {
    expect(readableEmployees(access(null))).toEqual({ OR: [] });
    expect(readableEmployees(access("own", [], null))).toEqual({ OR: [] });
  });
});
