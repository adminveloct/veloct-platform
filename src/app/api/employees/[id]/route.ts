import { z } from "zod";
import { ApiError, requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  employeeSelect,
  readableEmployees,
  toEmployeeJson,
} from "@/lib/employees";

export const GET = route(
  async (_request: Request, context: RouteContext<"/api/employees/[id]">) => {
    const { access } = await requirePermission("employee.read");
    const id = z.uuid().parse((await context.params).id);
    // Karyawan di luar cakupan juga dijawab 404 supaya keberadaannya tidak terungkap.
    const employee = await prisma.employee.findFirst({
      where: { AND: [{ id }, readableEmployees(access)] },
      select: employeeSelect,
    });
    if (!employee) throw new ApiError(404, "Karyawan tidak ditemukan.");
    return Response.json({ employee: toEmployeeJson(employee) });
  },
);
