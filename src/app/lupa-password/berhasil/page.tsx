import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { CircleCheckIcon } from "@/components/icons";
import { StatusBadge } from "../status-badge";

export const metadata: Metadata = {
  title: "Password diperbarui | Platform Internal VeloCT",
};

export default function BerhasilPage() {
  return (
    <AuthShell>
      <div className="space-y-4 text-center">
        <StatusBadge icon={CircleCheckIcon} tone="green" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Password diperbarui
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Masuk dengan password baru Anda.
          </p>
        </div>
      </div>

      <Link
        href="/login"
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
      >
        Masuk
      </Link>
    </AuthShell>
  );
}
