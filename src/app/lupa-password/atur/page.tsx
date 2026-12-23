import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ShieldCheckIcon } from "@/components/icons";
import { AturPasswordForm } from "./atur-password-form";
import { StatusBadge } from "../status-badge";

export const metadata: Metadata = {
  title: "Atur password baru | Platform Internal VeloCT",
};

export default function AturPage() {
  return (
    <AuthShell>
      <div className="space-y-4 text-center">
        <StatusBadge icon={ShieldCheckIcon} tone="indigo" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Atur password baru
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Pilih password yang belum Anda pakai di tempat lain.
          </p>
        </div>
      </div>
      <AturPasswordForm />
    </AuthShell>
  );
}
