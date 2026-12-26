import { ApiError, parseBody, requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import {
  audit,
  findRoleOr404,
  roleSelect,
  setPermissionsSchema,
} from "@/lib/role-admin";

export const PUT = route(
  async (
    request: Request,
    context: RouteContext<"/api/roles/[id]/permissions">,
  ) => {
    const { user } = await requirePermission("role.manage");
    const { id } = await context.params;
    const { permissions } = await parseBody(request, setPermissionsSchema);
    const role = await prisma.$transaction(async (tx) => {
      const current = await findRoleOr404(tx, id);
      if (current.isSystem) {
        throw new ApiError(409, "Hak akses peran sistem tidak dapat diubah.");
      }
      const found = await tx.permission.findMany({
        where: { code: { in: permissions.map((p) => p.code) } },
        select: { id: true, code: true },
      });
      const idByCode = new Map(found.map((p) => [p.code, p.id]));
      const unknown = permissions
        .filter((p) => !idByCode.has(p.code))
        .map((p) => p.code);
      if (unknown.length) {
        throw new ApiError(
          400,
          `Kode izin tidak dikenal: ${unknown.join(", ")}.`,
        );
      }
      const before = await tx.rolePermission.findMany({
        where: { roleId: id },
        select: { scope: true, permission: { select: { code: true } } },
      });
      await tx.rolePermission.deleteMany({ where: { roleId: id } });
      await tx.rolePermission.createMany({
        data: permissions.map((p) => ({
          roleId: id,
          permissionId: idByCode.get(p.code)!,
          scope: p.scope,
        })),
      });
      await audit(
        tx,
        user.id,
        "set_permissions",
        id,
        before.map((b) => ({ code: b.permission.code, scope: b.scope })),
        permissions,
      );
      return tx.role.findUniqueOrThrow({ where: { id }, select: roleSelect });
    });
    return Response.json({ role });
  },
);
