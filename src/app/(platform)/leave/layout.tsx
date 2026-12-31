import type { ReactNode } from "react";
import { LeaveStoreProvider } from "@/features/leave/leave-store";

export default function LeaveLayout({ children }: { children: ReactNode }) {
  return <LeaveStoreProvider>{children}</LeaveStoreProvider>;
}
