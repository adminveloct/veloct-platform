import {
  CheckCircleIcon,
  HourglassIcon,
  XCircleIcon,
} from "@/components/icons";
import type { LeaveRequestStatus } from "./types";

interface LeaveStatusBadgeProps {
  status: LeaveRequestStatus;
}

export function LeaveStatusBadge({ status }: LeaveStatusBadgeProps) {
  switch (status) {
    case "pending":
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--warning-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--warning-subtle-foreground)]">
          <HourglassIcon className="h-3.5 w-3.5" />
          Menunggu
        </span>
      );
    case "approved":
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--success-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--success-subtle-foreground)]">
          <CheckCircleIcon className="h-3.5 w-3.5" />
          Disetujui
        </span>
      );
    case "rejected":
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--destructive-subtle)] px-2.5 py-1 text-xs font-semibold text-[var(--destructive-subtle-foreground)]">
          <XCircleIcon className="h-3.5 w-3.5" />
          Ditolak
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--muted)] px-2.5 py-1 text-xs font-semibold text-[var(--muted-foreground)]">
          Dibatalkan
        </span>
      );
  }
}
