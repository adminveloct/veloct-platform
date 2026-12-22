import { getInitials } from "@/features/employees/types";
import { getCurrentUser } from "@/lib/session";
import { SignOutButton } from "./sign-out-button";

export async function UserAvatar() {
  const user = await getCurrentUser();

  return (
    <span
      title={user.name}
      aria-label={user.name}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primitives-indigo-100)] text-xs font-semibold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
    >
      {getInitials(user.name)}
    </span>
  );
}

export async function UserMenu() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primitives-indigo-100)] text-xs font-semibold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
        >
          {getInitials(user.name)}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-[var(--foreground)]">
            {user.name}
          </p>
          <p className="truncate text-xs text-[var(--muted-foreground)]">
            {user.email}
          </p>
        </div>
      </div>
      <SignOutButton />
    </div>
  );
}
