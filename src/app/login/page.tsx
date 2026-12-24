import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { auth } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk | Platform Internal VeloCT",
};

export const instant = false;

export default async function LoginPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/");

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
