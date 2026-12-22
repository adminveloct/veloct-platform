"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Sidebar, SidebarFallback } from "./sidebar";
import { Topbar } from "./topbar";

interface AppShellProps {
  children: ReactNode;
  userMenu?: ReactNode;
  mobileUserAvatar?: ReactNode;
}

export function AppShell({
  children,
  userMenu,
  mobileUserAvatar,
}: AppShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasMobileSidebarOpenRef = useRef(false);

  useEffect(() => {
    if (isMobileSidebarOpen) {
      closeButtonRef.current?.focus();
    } else if (wasMobileSidebarOpenRef.current) {
      menuButtonRef.current?.focus();
    }
    wasMobileSidebarOpenRef.current = isMobileSidebarOpen;
  }, [isMobileSidebarOpen]);

  useEffect(() => {
    if (!isMobileSidebarOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsMobileSidebarOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSidebarOpen]);

  return (
    <div className="flex min-h-dvh bg-[var(--background)] text-[var(--foreground)]">
      <Suspense fallback={<SidebarFallback userMenu={userMenu} />}>
        <Sidebar
          isMobileOpen={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          closeButtonRef={closeButtonRef}
          userMenu={userMenu}
        />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          isMobileSidebarOpen={isMobileSidebarOpen}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          menuButtonRef={menuButtonRef}
          mobileUserAvatar={mobileUserAvatar}
        />
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
