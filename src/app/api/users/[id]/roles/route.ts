import { ApiError, parseBody, requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";
import { assignmentSchema, audit, findRoleOr404 } from "@/lib/role-admin";

const assignmentSelect = {
  divisionId: true,
  assignedAt: true,
  role: { select: { id: true, code: true, name: true } },
} as const;

async function findUserOr404(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!user) throw new ApiError(404, "Pengguna tidak ditemukan.");
}

export const GET = route(
  async (_request: Request, context: RouteContext<"/api/users/[id]/roles">) => {
    await requirePermission("role.manage");
    const { id } = await context.params;
    await findUserOr404(id);
    const roles = await prisma.userRole.findMany({
      where: { userId: id },
      select: assignmentSelect,
      orderBy: { assignedAt: "asc" },
    });
    return Response.json({ roles });
  },
);

export const POST = route(
  async (request: Request, context: RouteContext<"/api/users/[id]/roles">) => {
    const { user } = await requirePermission("role.manage");
    const { id } = await context.params;
    const { roleId, divisionId = null } = await parseBody(
      request,
      assignmentSchema,
    );
    await findUserOr404(id);
    const assignment = await prisma.$transaction(async (tx) => {
      const role = await findRoleOr404(tx, roleId);
      if (!role.isActive) throw new ApiError(409, "Peran sedang nonaktif.");
      if (
        divisionId &&
        !(await tx.division.findUnique({
          where: { id: divisionId },
          select: { id: true },
        }))
      ) {
        throw new ApiError(404, "Divisi tidak ditemukan.");
      }
      const existing = await tx.userRole.findFirst({
        where: { userId: id, roleId, divisionId },
      });
      if (existing)
        throw new ApiError(409, "Pengguna sudah memegang peran ini.");
      const created = await tx.userRole.create({
        data: { userId: id, roleId, divisionId, assignedById: user.id },
        select: assignmentSelect,
      });
      await audit(tx, user.id, "assign", roleId, undefined, {
        userId: id,
        divisionId,
      });
      return created;
    });
    return Response.json({ role: assignment }, { status: 201 });
  },
);

export const DELETE = route(
  async (request: Request, context: RouteContext<"/api/users/[id]/roles">) => {
    const { user } = await requirePermission("role.manage");
    const { id } = await context.params;
    const params = new URL(request.url).searchParams;
    const { roleId, divisionId = null } = assignmentSchema.parse({
      roleId: params.get("roleId"),
      divisionId: params.get("divisionId"),
    });
    await prisma.$transaction(async (tx) => {
      const role = await findRoleOr404(tx, roleId);
      const { count } = await tx.userRole.deleteMany({
        where: { userId: id, roleId, divisionId },
      });
      if (count === 0)
        throw new ApiError(404, "Pengguna tidak memegang peran ini.");
      if (
        role.code === "SUPER_ADMIN" &&
        (await tx.userRole.count({ where: { roleId } })) === 0
      ) {
        throw new ApiError(409, "Harus tersisa minimal satu Super Admin.");
      }
      await audit(
        tx,
        user.id,
        "revoke",
        roleId,
        { userId: id, divisionId },
        undefined,
      );
    });
    return new Response(null, { status: 204 });
  },
);
