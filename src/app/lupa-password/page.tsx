import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ArrowLeftIcon } from "@/components/icons";
import { LupaPasswordForm } from "./lupa-form";

export const metadata: Metadata = {
  title: "Lupa password | Platform Internal VeloCT",
};

export default function LupaPasswordPage() {
  return (
    <AuthShell>
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Lupa password</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Masukkan email Anda. Kami kirim tautan untuk mengatur ulang password.
        </p>
      </div>
      <LupaPasswordForm />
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
