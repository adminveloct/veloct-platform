"use client";

import type { ReactNode, RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarIcon,
  ClipboardCheckIcon,
  ClockIcon,
  HistoryIcon,
  HomeIcon,
  LayersIcon,
  UsersIcon,
} from "@/components/icons";
import { NAVIGATION_ITEMS, isNavItemActive } from "@/config/navigation";

interface SidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  closeButtonRef?: RefObject<HTMLButtonElement | null>;
  userMenu?: ReactNode;
}

interface SidebarContentProps {
  pathname: string | null;
  onNavigate?: () => void;
  showCloseButton?: boolean;
  onClose?: () => void;
  closeButtonRef?: RefObject<HTMLButtonElement | null>;
  userMenu?: ReactNode;
}

function VeloctBrandMark() {
  return (
    <Image
      src="/images/logo-veloct-black.png"
      alt="VeloCT"
      width={600}
      height={416}
      priority
      className="h-11 w-auto object-contain"
    />
  );
}

function NavItemIcon({ href }: { href: string }) {
  const className = "shrink-0";

  switch (href) {
    case "/":
      return <HomeIcon className={className} />;
    case "/employees":
      return <UsersIcon className={className} />;
    case "/divisions":
      return <LayersIcon className={className} />;
    case "/attendance":
      return <ClockIcon className={className} />;
    case "/leave":
      return <CalendarIcon className={className} />;
    case "/approvals":
      return <ClipboardCheckIcon className={className} />;
    case "/audit-log":
      return <HistoryIcon className={className} />;
    default:
      return null;
  }
}

function SidebarContent({
  pathname,
  onNavigate,
  showCloseButton = false,
  onClose,
  closeButtonRef,
  userMenu,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-[var(--card)]">
      <div
        className={`flex items-center px-5 pt-5 pb-4 ${showCloseButton ? "justify-between" : "justify-center"}`}
      >
        <Link
          href="/"
          onClick={onNavigate}
          aria-label="VeloCT Platform Internal"
          className="inline-flex flex-col"
        >
          <VeloctBrandMark />
        </Link>

        {showCloseButton && onClose ? (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="rounded-md border border-[var(--border)] px-2.5 py-1 text-xs font-medium text-[var(--primitives-neutral-700)] hover:bg-[var(--primitives-neutral-100)] dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            Tutup
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Navigasi utama"
        className="flex-1 scrollbar-none overflow-y-auto px-3 py-2"
      >
        <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-[var(--primitives-neutral-600)] uppercase dark:text-zinc-400">
          Menu
        </p>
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
                      ? "flex items-center justify-between gap-3 rounded-lg bg-[var(--primitives-indigo-100)] px-3 py-2.5 text-[15px] font-semibold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/60 dark:text-indigo-300"
                      : "flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-[15px] font-medium text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-100)] hover:text-[var(--primitives-neutral-900)] dark:text-zinc-300 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-50"
                  }
                >
                  <span className="flex items-center gap-3">
                    <NavItemIcon href={item.href} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && item.badge > 0 ? (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C82A16] px-1.5 text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {userMenu ? (
        <div className="border-t border-[var(--border)] px-4 py-3.5">
          {userMenu}
        </div>
      ) : null}
    </div>
  );
}

export function SidebarFallback({ userMenu }: { userMenu?: ReactNode }) {
  return (
    <aside className="hidden w-60 shrink-0 border-r border-[var(--border)] bg-[var(--card)] lg:block">
      <div className="sticky top-0 h-dvh">
        <SidebarContent pathname={null} userMenu={userMenu} />
      </div>
    </aside>
  );
}

export function Sidebar({
  isMobileOpen,
  onCloseMobile,
  closeButtonRef,
  userMenu,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-[var(--border)] bg-[var(--card)] lg:block">
        <div className="sticky top-0 h-dvh">
          <SidebarContent pathname={pathname} userMenu={userMenu} />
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
            className="fixed inset-y-0 left-0 z-50 w-64 border-r border-[var(--border)] bg-[var(--card)] shadow-lg"
          >
            <SidebarContent
              pathname={pathname}
              onNavigate={onCloseMobile}
              showCloseButton
              onClose={onCloseMobile}
              closeButtonRef={closeButtonRef}
              userMenu={userMenu}
            />
          </aside>
        </div>
      ) : null}
    </>
  );
}
