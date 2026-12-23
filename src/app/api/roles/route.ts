import { parseBody, requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { audit, createRoleSchema, roleSelect } from "@/lib/role-admin";

export const GET = route(async () => {
  await requirePermission("role.manage");
  const roles = await prisma.role.findMany({
    select: roleSelect,
    orderBy: { code: "asc" },
  });
  return Response.json({ roles });
});

export const POST = route(async (request: Request) => {
  const { user } = await requirePermission("role.manage");
  const data = await parseBody(request, createRoleSchema);
  const role = await prisma.$transaction(async (tx) => {
    const created = await tx.role.create({ data, select: roleSelect });
    await audit(tx, user.id, "create", created.id, undefined, data);
    return created;
  });
  return Response.json({ role }, { status: 201 });
});
