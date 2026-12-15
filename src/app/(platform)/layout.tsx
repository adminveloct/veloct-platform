import { AppShell } from "@/components/layout/app-shell";

export default function PlatformLayout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
