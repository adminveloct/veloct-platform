"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getActiveNavItem } from "@/config/navigation";

interface TopbarProps {
  isMobileSidebarOpen: boolean;
  onOpenMobileSidebar: () => void;
  userMenu?: ReactNode;
}

function TopbarTitle() {
  const pathname = usePathname();
  const activeItem = getActiveNavItem(pathname);
  const title = activeItem?.label ?? "Platform Internal VeloCT";

  return (
    <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
      {title}
    </span>
  );
}

export function Topbar({
  isMobileSidebarOpen,
  onOpenMobileSidebar,
  userMenu,
}: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur-sm lg:px-8 dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-expanded={isMobileSidebarOpen}
          aria-controls="mobile-sidebar"
          className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 lg:hidden dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Menu
        </button>
        <Suspense
          fallback={
            <span className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
              Platform Internal VeloCT
            </span>
          }
        >
          <TopbarTitle />
        </Suspense>
      </div>
      {userMenu}
    </header>
  );
}
