import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ArrowLeftIcon, EyeSlashIcon } from "@/components/icons";
import { StatusBadge } from "../status-badge";

export const metadata: Metadata = {
  title: "Tautan tidak berlaku | Platform Internal VeloCT",
};

export default function TidakBerlakuPage() {
  return (
    <AuthShell>
      <div className="space-y-4 text-center">
        <StatusBadge icon={EyeSlashIcon} tone="yellow" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            Tautan tidak berlaku
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Tautan sudah dipakai atau melewati batas waktu. Minta tautan baru
            untuk mengatur ulang password.
          </p>
        </div>
      </div>

      <Link
        href="/lupa-password"
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
      >
        Minta tautan baru
      </Link>

      <p className="text-center text-sm">
        <Link
          href="/login"
          className="inline-flex items-center gap-1 font-bold text-[var(--primitives-indigo-600)] hover:underline"
        >
          <ArrowLeftIcon />
          Kembali ke halaman masuk
        </Link>
      </p>
    </AuthShell>
  );
}
