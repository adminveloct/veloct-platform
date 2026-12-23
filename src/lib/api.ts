import { ZodError, type ZodType } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { loadAccess } from "@/lib/access";
import { can, type Target } from "@/lib/rbac";
import { getActiveUser } from "@/lib/session";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function requireApiUser() {
  const user = await getActiveUser();
  if (!user) throw new ApiError(401, "Silakan masuk terlebih dahulu.");
  return user;
}

export async function requirePermission(code: string, target?: Target) {
  const user = await requireApiUser();
  const access = await loadAccess(user.id);
  if (!can(access, code, target)) {
    throw new ApiError(
      403,
      "Anda tidak memiliki hak akses untuk tindakan ini.",
    );
  }
  return { user, access };
}

export async function parseBody<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  const body = await request.json().catch(() => {
    throw new ApiError(400, "Body permintaan harus berupa JSON.");
  });
  return schema.parse(body);
}

export function route<C>(
  handler: (request: Request, context: C) => Promise<Response>,
) {
  return async (request: Request, context: C) => {
    try {
      return await handler(request, context);
    } catch (error) {
      if (error instanceof ApiError) {
        return Response.json(
          { error: error.message },
          { status: error.status },
        );
      }
      if (error instanceof ZodError) {
        return Response.json(
          { error: "Data tidak valid.", issues: error.issues },
          { status: 400 },
        );
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        return Response.json({ error: "Data sudah ada." }, { status: 409 });
      }
      throw error;
    }
  };
}
