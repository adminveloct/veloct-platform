import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { canStartSession } from "@/lib/account-status";
import { auth, findEmployeeStatus } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function getActiveUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  // Karyawan yang dinonaktifkan saat masih login langsung kehilangan sesinya.
  if (!(await canStartSession(session.user.id, findEmployeeStatus))) {
    await prisma.session.deleteMany({ where: { userId: session.user.id } });
    return null;
  }
  const { id, name, email } = session.user;
  return { id, name, email };
}

export const getCurrentUser = cache(async () => {
  const user = await getActiveUser();
  if (!user) redirect("/login");
  return user;
});
