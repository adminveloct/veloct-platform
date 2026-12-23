"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/icons";

export function AturPasswordForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputBorderClass = error
    ? "border-[var(--destructive)]"
    : "border-[var(--border)]";
  const fieldClassName = `h-11 w-full rounded-lg border ${inputBorderClass} bg-[var(--card)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const confirm = String(form.get("confirm"));

    if (password !== confirm) {
      setError("Password tidak cocok. Periksa kembali kedua isian Anda.");
      return;
    }

    setError(null);
    router.push("/lupa-password/berhasil");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? (
        <div
          role="alert"
          className="rounded-xl bg-[var(--destructive-soft)] p-4 text-sm font-bold text-[var(--foreground)]"
        >
          {error}
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label htmlFor="password" className="block text-sm font-semibold">
          Password baru
        </label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            placeholder="Masukkan password baru"
            className={`${fieldClassName} pr-10 pl-10`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={
              showPassword
                ? "Sembunyikan password baru"
                : "Tampilkan password baru"
            }
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {showPassword ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="confirm" className="block text-sm font-semibold">
          Ulangi password baru
        </label>
        <div className="relative">
          <LockIcon className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            id="confirm"
            name="confirm"
            type={showConfirm ? "text" : "password"}
            autoComplete="new-password"
            required
            placeholder="Ketik ulang password baru"
            className={`${fieldClassName} pr-10 pl-10`}
          />
          <button
            type="button"
            onClick={() => setShowConfirm((value) => !value)}
            aria-label={
              showConfirm
                ? "Sembunyikan ulangi password"
                : "Tampilkan ulangi password"
            }
            className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        className="h-11 w-full rounded-lg bg-[var(--primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
      >
        Simpan password
      </button>
    </form>
  );
}
