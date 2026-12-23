import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk | Platform Internal VeloCT",
};

export default function LoginPage() {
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
