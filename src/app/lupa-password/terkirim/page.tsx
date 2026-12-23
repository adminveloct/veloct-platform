import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { MailCheckIcon } from "@/components/icons";
import { StatusBadge } from "../status-badge";

export const metadata: Metadata = {
  title: "Cek email Anda | Platform Internal VeloCT",
};

export default function TerkirimPage() {
  return (
    <AuthShell>
      <div className="space-y-4 text-center">
        <StatusBadge icon={MailCheckIcon} tone="indigo" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Cek email Anda</h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Jika email itu terdaftar, tautan atur ulang sudah kami kirim.
            Tautan hanya berlaku sekali dan punya batas waktu.
          </p>
        </div>
      </div>

      <Link
        href="/login"
        className="flex h-11 w-full items-center justify-center rounded-lg bg-[var(--primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
      >
        Kembali ke halaman masuk
      </Link>

      <p className="text-center text-sm text-[var(--muted-foreground)]">
        Belum menerima?{" "}
        <Link
          href="/lupa-password/terkirim"
          className="font-bold text-[var(--primitives-indigo-600)] hover:underline"
        >
          Kirim ulang tautan
        </Link>
      </p>
    </AuthShell>
  );
}
