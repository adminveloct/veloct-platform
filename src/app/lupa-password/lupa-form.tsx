"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { MailIcon, SendIcon } from "@/components/icons";

export function LupaPasswordForm() {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: setelah API reset password tersedia, panggil
    // authClient.requestPasswordReset({ email }) sebelum navigasi.
    router.push("/lupa-password/terkirim");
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
            className="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--card)] pr-3 pl-10 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
          />
        </div>
      </div>

      <button
        type="submit"
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)]"
      >
        <SendIcon />
        Kirim tautan
      </button>
    </form>
  );
}
