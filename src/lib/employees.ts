import type { Prisma } from "@/generated/prisma/client";
import type { Access } from "@/lib/rbac";

export const employeeSelect = {
  id: true,
  employeeCode: true,
  fullName: true,
  phone: true,
  employmentType: true,
  joinDate: true,
  endDate: true,
  status: true,
  updatedAt: true,
  division: { select: { id: true, code: true, name: true } },
  position: { select: { id: true, name: true } },
  manager: { select: { id: true, fullName: true } },
  user: {
    select: {
      email: true,
      roles: {
        select: {
          divisionId: true,
          role: { select: { code: true, name: true } },
        },
        orderBy: { assignedAt: "asc" },
      },
    },
  },
} satisfies Prisma.EmployeeSelect;

type EmployeeRow = Prisma.EmployeeGetPayload<{ select: typeof employeeSelect }>;

const toDateOnly = (date: Date) => date.toISOString().slice(0, 10);

export function toEmployeeJson({ user, ...employee }: EmployeeRow) {
  return {
    ...employee,
    email: user.email,
    joinDate: toDateOnly(employee.joinDate),
    endDate: employee.endDate && toDateOnly(employee.endDate),
    roles: user.roles.map(({ role, divisionId }) => ({ ...role, divisionId })),
  };
}

// Versi query dari can(access, "employee.read", target); hasil keduanya harus sama.
export function readableEmployees(access: Access): Prisma.EmployeeWhereInput {
  const grant = access.grants.get("employee.read");
  if (grant?.scope === "all") return {};
  const allowed: Prisma.EmployeeWhereInput[] = [];
  if (grant && access.employeeId) allowed.push({ id: access.employeeId });
  if (grant?.scope === "division") {
    allowed.push({ divisionId: { in: [...grant.divisionIds] } });
  }
  // OR kosong di Prisma tidak mengembalikan baris apa pun.
  return { OR: allowed };
}
