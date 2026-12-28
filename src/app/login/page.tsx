import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { getActiveUser } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk | Platform Internal VeloCT",
};

export const instant = false;

export default async function LoginPage() {
  const user = await getActiveUser();
  if (user) redirect("/");

  return (
    <AuthShell>
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Masuk</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Gunakan email VeloCT dan password Anda.
        </p>
      </div>
      <LoginForm />
    </AuthShell>
  );
}
