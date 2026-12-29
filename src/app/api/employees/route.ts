import { requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  employeeSelect,
  readableEmployees,
  toEmployeeJson,
} from "@/lib/employees";

export const GET = route(async () => {
  const { access } = await requirePermission("employee.read");
  const employees = await prisma.employee.findMany({
    where: readableEmployees(access),
    select: employeeSelect,
    orderBy: { employeeCode: "asc" },
  });
  return Response.json({ employees: employees.map(toEmployeeJson) });
});
