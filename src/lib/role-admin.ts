import { z } from "zod";
import type { Prisma } from "@/generated/prisma/client";
import { ApiError } from "@/lib/api";
import { SCOPES } from "@/lib/rbac";

export const roleSelect = {
  id: true,
  code: true,
  name: true,
  description: true,
  isSystem: true,
  isActive: true,
  permissions: {
    select: { scope: true, permission: { select: { code: true } } },
    orderBy: { permission: { code: "asc" } },
  },
} satisfies Prisma.RoleSelect;

export const createRoleSchema = z.object({
  code: z
    .string()
    .regex(
      /^[A-Z][A-Z0-9_]{1,39}$/,
      "Kode memakai huruf besar, angka, dan garis bawah.",
    ),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().max(500).optional(),
});

export const updateRoleSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    description: z.string().trim().max(500).nullable(),
    isActive: z.boolean(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Tidak ada perubahan.");

export const setPermissionsSchema = z.object({
  permissions: z
    .array(z.object({ code: z.string().min(1), scope: z.enum(SCOPES) }))
    .refine(
      (items) => new Set(items.map((i) => i.code)).size === items.length,
      "Kode izin tidak boleh ganda.",
    ),
});

export const assignmentSchema = z.object({
  roleId: z.uuid(),
  divisionId: z.uuid().nullable().optional(),
});

export async function findRoleOr404(tx: Prisma.TransactionClient, id: string) {
  const role = await tx.role.findUnique({
    where: { id },
    select: { id: true, code: true, isSystem: true, isActive: true },
  });
  if (!role) throw new ApiError(404, "Peran tidak ditemukan.");
  return role;
}

export function audit(
  tx: Prisma.TransactionClient,
  actorUserId: string,
  action: string,
  roleId: string,
  oldValues: Prisma.InputJsonValue | undefined,
  newValues: Prisma.InputJsonValue | undefined,
) {
  return tx.auditLog.create({
    data: {
      actorUserId,
      action,
      entityType: "role",
      entityId: roleId,
      oldValues,
      newValues,
    },
  });
}
