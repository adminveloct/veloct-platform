"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAVIGATION_ITEMS, isNavItemActive } from "@/config/navigation";

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

interface SidebarContentProps {
  pathname: string | null;
  onNavigate?: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
}

function SidebarContent({
  pathname,
  onNavigate,
  showCloseButton = false,
  onClose,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-5 dark:border-zinc-800">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex flex-col leading-tight"
        >
          <span className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            VeloCT
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Platform Internal
          </span>
        </Link>

        {showCloseButton && onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Tutup
          </button>
        ) : null}
      </div>

      <nav aria-label="Navigasi utama" className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-1">
          {NAVIGATION_ITEMS.map((item) => {
            const isActive =
              pathname !== null && isNavItemActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "block rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                      : "block rounded-md px-3 py-2 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-50"
                  }
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

export function SidebarFallback() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-zinc-50/70 lg:block dark:border-zinc-800 dark:bg-zinc-950">
      <div className="sticky top-0 h-dvh">
        <SidebarContent pathname={null} />
      </div>
    </aside>
  );
}

export function Sidebar({ isMobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-zinc-50/70 lg:block dark:border-zinc-800 dark:bg-zinc-950">
        <div className="sticky top-0 h-dvh">
          <SidebarContent pathname={pathname} />
        </div>
      </aside>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            aria-hidden="true"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-[1px]"
          />
          <aside
            id="mobile-sidebar"
            aria-label="Navigasi samping"
            className="fixed inset-y-0 left-0 z-50 w-64 border-r border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-950"
          >
            <SidebarContent
              pathname={pathname}
              onNavigate={onCloseMobile}
              showCloseButton
              onClose={onCloseMobile}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
