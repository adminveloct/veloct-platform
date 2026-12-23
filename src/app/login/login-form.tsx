"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserCheckIcon,
} from "@/components/icons";
import { authClient } from "@/lib/auth-client";

function errorMessage(status: number, message?: string): string {
  if (status === 403 && message) return message;
  if (status === 429)
    return "Terlalu banyak percobaan. Coba lagi beberapa saat lagi.";
  if (status === 401) return "Email atau password salah.";
  return "Tidak dapat masuk. Coba lagi.";
}

const fieldClassName =
  "h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsPending(true);
    setError(null);

    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });

    if (error) {
      setError(errorMessage(error.status, error.message));
      setIsPending(false);
      return;
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className="block text-sm font-semibold">
          Email
        </label>
        <div className="relative">
          <MailIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="nama@veloct.co.id"
            className={`${fieldClassName} pr-3 pl-10`}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-semibold">
          Password
        </label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Masukkan password"
            className={`${fieldClassName} pr-10 pl-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={
              showPassword ? "Sembunyikan password" : "Tampilkan password"
            }
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled
          title="Fitur reset password menyusul"
          className="cursor-not-allowed text-sm font-bold text-[var(--primitives-indigo-600)] opacity-50"
        >
          Lupa password?
        </button>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-[var(--destructive)]">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="h-11 w-full rounded-lg bg-[var(--primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:opacity-60"
      >
        {isPending ? "Memproses..." : "Masuk"}
      </button>

      <div className="flex items-center gap-3 text-xs text-[var(--muted-foreground)]">
        <span className="h-px flex-1 bg-[var(--border)]" />
        <span>atau</span>
        <span className="h-px flex-1 bg-[var(--border)]" />
      </div>

      <button
        type="button"
        disabled
        title="Masuk Google menyusul"
        className="flex h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm font-semibold text-[var(--foreground)] opacity-60"
      >
        <UserCheckIcon />
        Masuk dengan Google
      </button>

      <p className="text-center text-xs text-[var(--muted-foreground)]">
        Masuk dengan Google hanya untuk email yang sudah terdaftar sebagai
        karyawan.
      </p>
    </form>
  );
}
