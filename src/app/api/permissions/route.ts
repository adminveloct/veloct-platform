import { requirePermission, route } from "@/lib/api";
import { prisma } from "@/lib/db";

export const GET = route(async () => {
  await requirePermission("role.manage");
  const permissions = await prisma.permission.findMany({
    select: { code: true, module: true, action: true, description: true },
    orderBy: { code: "asc" },
  });
  return Response.json({ permissions });
});
