"use client";

import { useRouter } from "next/navigation";
import { LogOutIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      aria-label="Keluar"
      title="Keluar"
      className="inline-flex shrink-0 items-center justify-center rounded-md p-1.5 text-[var(--primitives-neutral-600)] transition-colors hover:bg-[var(--primitives-neutral-100)] hover:text-[var(--foreground)] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      <LogOutIcon />
    </button>
  );
}
