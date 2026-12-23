import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { canStartSession } from "@/lib/account-status";
import { prisma } from "@/lib/db";

const DAY = 60 * 60 * 24;

export const findEmployeeStatus = (userId: string) =>
  prisma.employee.findUnique({ where: { userId }, select: { status: true } });

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
  },
  session: { expiresIn: 7 * DAY, updateAge: DAY },
  databaseHooks: {
    session: {
      create: {
        before: async (session) => {
          const allowed = await canStartSession(
            session.userId,
            findEmployeeStatus,
          );
          if (!allowed) {
            throw new APIError("FORBIDDEN", {
              message: "Akun Anda sudah dinonaktifkan.",
            });
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
});
