"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarCheckIcon,
  CalendarIcon,
  HourglassIcon,
  PlusIcon,
} from "@/components/icons";
import { LeaveStatusBadge } from "./leave-status-badge";
import { useLeaveStore } from "./leave-store";
import {
  type LeaveStatusFilter,
  countWorkingDays,
  formatLeaveDateRange,
  getLeaveEmployeeName,
} from "./types";

const STATUS_TABS: { key: LeaveStatusFilter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "pending", label: "Menunggu" },
  { key: "approved", label: "Disetujui" },
  { key: "rejected", label: "Ditolak" },
];

export function LeaveList() {
  const { requests, cancelRequest } = useLeaveStore();
  const [activeFilter, setActiveFilter] = useState<LeaveStatusFilter>("all");

  const counts = useMemo(() => {
    return {
      all: requests.length,
      pending: requests.filter((item) => item.status === "pending").length,
      approved: requests.filter((item) => item.status === "approved").length,
      rejected: requests.filter((item) => item.status === "rejected").length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    if (activeFilter === "all") return requests;
    return requests.filter((item) => item.status === activeFilter);
  }, [requests, activeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <span className="inline-flex items-center rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-foreground)]">
            Data contoh
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
            Izin
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Pengajuan Anda dan keputusan atasan.
          </p>
        </div>

        <Link
          href="/leave/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)] sm:self-center"
        >
          <PlusIcon className="h-4 w-4" />
          Ajukan izin
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Filter status pengajuan izin"
        className="flex scrollbar-none items-center gap-x-3 overflow-x-auto border-b border-[var(--border)] sm:gap-x-6"
      >
        {STATUS_TABS.map((tab) => {
          const isActive = activeFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveFilter(tab.key)}
              className={
                isActive
                  ? "inline-flex shrink-0 items-center gap-1.5 border-b-2 border-[var(--primary)] pb-2.5 text-xs font-semibold whitespace-nowrap text-[var(--primary)] sm:gap-2 sm:pb-3 sm:text-sm"
                  : "inline-flex shrink-0 items-center gap-1.5 border-b-2 border-transparent pb-2.5 text-xs font-medium whitespace-nowrap text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] sm:gap-2 sm:pb-3 sm:text-sm"
              }
            >
              <span>{tab.label}</span>
              <span
                className={
                  isActive
                    ? "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[11px] font-semibold text-[var(--primary-foreground)] tabular-nums sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-xs"
                    : "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--muted)] px-1 text-[11px] font-semibold text-[var(--muted-foreground)] tabular-nums sm:h-5 sm:min-w-5 sm:px-1.5 sm:text-xs"
                }
              >
                {counts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      {filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[var(--foreground)]">
            Belum ada pengajuan izin pada filter ini.
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Pilih filter lain atau ajukan izin baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRequests.map((item) => {
            const approverName = getLeaveEmployeeName(item.approverCode);
            const employeeName = getLeaveEmployeeName(item.employeeCode);
            const workingDays = countWorkingDays(item.startDate, item.endDate);
            const durationLabel = `${workingDays} hari kerja`;
            const dateRangeLabel = formatLeaveDateRange(
              item.startDate,
              item.endDate,
            );

            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex min-w-0 items-start gap-2">
                      <CalendarIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <h2 className="min-w-0 text-base leading-snug font-semibold break-words text-[var(--foreground)]">
                        {dateRangeLabel}
                      </h2>
                    </div>
                    <LeaveStatusBadge status={item.status} />
                  </div>

                  <div className="space-y-1">
                    <p className="text-sm break-words text-[var(--muted-foreground)]">
                      {durationLabel}. {item.reason}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Pemohon: {employeeName}
                    </p>
                  </div>
                </div>

                {item.status === "pending" ? (
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-stretch">
                    <p className="flex min-w-0 flex-1 items-center gap-2 text-xs leading-snug text-[var(--muted-foreground)] sm:flex-none">
                      <HourglassIcon className="h-3.5 w-3.5 shrink-0 text-[var(--warning-subtle-foreground)]" />
                      <span className="min-w-0 break-words">
                        Menunggu keputusan {approverName}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => cancelRequest(item.id)}
                      className="shrink-0 rounded-lg border border-[var(--border)] bg-[var(--card)] px-5 py-2 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--muted)] sm:w-full sm:px-4"
                    >
                      Batalkan
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {item.decisionNote ? (
                      <div className="rounded-xl bg-[var(--muted)]/60 p-3.5">
                        <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                          Catatan dari {approverName}
                        </p>
                        <p className="mt-1 text-sm break-words text-[var(--foreground)]">
                          {item.decisionNote}
                        </p>
                      </div>
                    ) : null}
                    {item.status === "approved" ? (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)]">
                        <CalendarCheckIcon className="h-4 w-4 shrink-0 text-[var(--success-subtle-foreground)]" />
                        <span>Google Calendar (belum terintegrasi)</span>
                      </p>
                    ) : null}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
