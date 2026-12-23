import { loadAccess } from "@/lib/access";
import { requireApiUser, route } from "@/lib/api";

export const GET = route(async () => {
  const user = await requireApiUser();
  const { grants } = await loadAccess(user.id);
  const permissions = [...grants]
    .map(([code, { scope }]) => ({ code, scope }))
    .sort((a, b) => a.code.localeCompare(b.code));
  return Response.json({ user, permissions });
});
