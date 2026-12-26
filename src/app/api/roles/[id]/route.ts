import { ApiError, parseBody, requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  audit,
  findRoleOr404,
  roleSelect,
  updateRoleSchema,
} from "@/lib/role-admin";

export const PATCH = route(
  async (request: Request, context: RouteContext<"/api/roles/[id]">) => {
    const { user } = await requirePermission("role.manage");
    const { id } = await context.params;
    const data = await parseBody(request, updateRoleSchema);
    const role = await prisma.$transaction(async (tx) => {
      const current = await findRoleOr404(tx, id);
      if (current.isSystem && data.isActive === false) {
        throw new ApiError(409, "Peran sistem tidak dapat dinonaktifkan.");
      }
      const updated = await tx.role.update({
        where: { id },
        data,
        select: roleSelect,
      });
      await audit(tx, user.id, "update", id, undefined, data);
      return updated;
    });
    return Response.json({ role });
  },
);
