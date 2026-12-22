"use client";

import { Suspense, type ReactNode, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellIcon, MenuIcon } from "@/components/icons";
import { getActiveNavItem } from "@/config/navigation";

interface TopbarProps {
  isMobileSidebarOpen: boolean;
  onOpenMobileSidebar: () => void;
  menuButtonRef?: RefObject<HTMLButtonElement | null>;
  mobileUserAvatar?: ReactNode;
}

function TopbarBreadcrumb() {
  const pathname = usePathname();
  const activeItem = getActiveNavItem(pathname);
  const title = activeItem?.label ?? "Platform Internal";

  return (
    <p className="hidden text-xs text-[var(--muted-foreground)] lg:block">
      VeloCT <span className="mx-1.5">&gt;</span>{" "}
      <span className="font-semibold text-[var(--foreground)]">{title}</span>
    </p>
  );
}

export function Topbar({
  isMobileSidebarOpen,
  onOpenMobileSidebar,
  menuButtonRef,
  mobileUserAvatar,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between bg-[var(--background)]/95 px-4 backdrop-blur-sm lg:h-14 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Menu"
          aria-expanded={isMobileSidebarOpen}
          aria-controls={isMobileSidebarOpen ? "mobile-sidebar" : undefined}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] transition-colors hover:bg-[var(--primitives-neutral-100)] lg:hidden dark:hover:bg-zinc-800"
        >
          <MenuIcon />
        </button>

        <Link
          href="/"
          aria-label="VeloCT Platform Internal"
          className="inline-flex items-center lg:hidden"
        >
          <Image
            src="/images/logo-veloct-black.png"
            alt="VeloCT"
            width={600}
            height={416}
            priority
            className="h-9 w-auto object-contain"
          />
        </Link>

        <Suspense
          fallback={
            <p className="hidden text-xs text-[var(--muted-foreground)] lg:block">
              VeloCT <span className="mx-1.5">&gt;</span>{" "}
              <span className="font-semibold text-[var(--foreground)]">
                Platform Internal
              </span>
            </p>
          }
        >
          <TopbarBreadcrumb />
        </Suspense>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Notifikasi"
          className="relative inline-flex items-center justify-center rounded-md p-1.5 text-[#222222] transition-colors hover:bg-[var(--primitives-neutral-100)] dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <BellIcon />
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-0.5 h-1.5 w-1.5 rounded-full bg-[var(--primitives-red-700)]"
          />
        </button>
        {mobileUserAvatar ? (
          <div className="lg:hidden">{mobileUserAvatar}</div>
        ) : null}
      </div>
    </header>
  );
}
