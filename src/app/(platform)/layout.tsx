import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { UserAvatar, UserMenu } from "@/components/layout/user-menu";

export default function PlatformLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      userMenu={
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      }
      mobileUserAvatar={
        <Suspense fallback={null}>
          <UserAvatar />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
