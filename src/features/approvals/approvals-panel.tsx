"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  CloseIcon,
  InfoCircleIcon,
  XCircleIcon,
} from "@/components/icons";
import { getInitials } from "@/features/employees/types";
import {
  countWorkingDays,
  formatLeaveDateRange,
  getLeaveEmployeeName,
} from "@/features/leave/types";
import {
  getSampleDivisionName,
  getSampleEmployeeByCode,
} from "@/lib/mock-data/veloct-sample";
import {
  type ApprovalDecision,
  SAMPLE_APPROVER_CODE,
  useApprovalsStore,
} from "./approvals-store";

interface ActiveAction {
  requestId: string;
  decision: ApprovalDecision;
}

export function ApprovalsPanel() {
  const { requests, lastDecision, decideRequest } = useApprovalsStore();
  const [activeAction, setActiveAction] = useState<ActiveAction | null>(null);
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);
  const noteInputRef = useRef<HTMLTextAreaElement>(null);
  const triggerButtonRef = useRef<HTMLButtonElement | null>(null);

  const pendingRequests = useMemo(
    () =>
      requests.filter(
        (item) =>
          item.status === "pending" &&
          item.approverCode === SAMPLE_APPROVER_CODE,
      ),
    [requests],
  );

  const activeRequest = useMemo(() => {
    if (!activeAction) return null;
    return requests.find((item) => item.id === activeAction.requestId) ?? null;
  }, [activeAction, requests]);

  const viewerName = getLeaveEmployeeName(SAMPLE_APPROVER_CODE);

  useEffect(() => {
    if (!activeAction) return;
    noteInputRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveAction(null);
        setNote("");
        setNoteError(null);
        triggerButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeAction]);

  function openDecisionDialog(
    requestId: string,
    decision: ApprovalDecision,
    trigger: HTMLButtonElement,
  ) {
    triggerButtonRef.current = trigger;
    setActiveAction({ requestId, decision });
    setNote("");
    setNoteError(null);
  }

  function closeDecisionDialog(restoreFocus = true) {
    setActiveAction(null);
    setNote("");
    setNoteError(null);
    if (restoreFocus) {
      triggerButtonRef.current?.focus();
    }
  }

  function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeAction) return;

    if (activeAction.decision === "rejected" && !note.trim()) {
      setNoteError("Catatan penolakan wajib diisi.");
      noteInputRef.current?.focus();
      return;
    }

    const ok = decideRequest(
      activeAction.requestId,
      activeAction.decision,
      note,
    );
    if (ok) {
      closeDecisionDialog(false);
    }
  }

  const subtitle =
    pendingRequests.length > 0
      ? `${pendingRequests.length} pengajuan menunggu keputusan Anda.`
      : "Tidak ada pengajuan yang menunggu keputusan Anda.";

  const activeEmployee = activeRequest
    ? getSampleEmployeeByCode(activeRequest.employeeCode)
    : undefined;
  const activeEmployeeName =
    activeEmployee?.fullName ?? activeRequest?.employeeCode ?? "";
  const activeFirstName = activeEmployeeName.split(/\s+/)[0] ?? "";
  const activeDateRange = activeRequest
    ? formatLeaveDateRange(activeRequest.startDate, activeRequest.endDate)
    : "";
  const activeWorkingDays = activeRequest
    ? countWorkingDays(activeRequest.startDate, activeRequest.endDate)
    : 0;
  const isRejecting = activeAction?.decision === "rejected";

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="inline-flex items-center rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-foreground)]">
          Data contoh
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          Persetujuan Izin
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">{subtitle}</p>
      </div>

      <div
        role="tablist"
        aria-label="Bagian persetujuan izin"
        className="flex scrollbar-none items-center gap-x-6 overflow-x-auto border-b border-[var(--border)]"
      >
        <button
          type="button"
          role="tab"
          aria-selected="true"
          className="inline-flex shrink-0 items-center gap-2 border-b-2 border-[var(--primary)] pb-3 text-sm font-semibold whitespace-nowrap text-[var(--primary)]"
        >
          <span>Menunggu</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--primary)] px-1.5 text-xs font-semibold text-[var(--primary-foreground)] tabular-nums">
            {pendingRequests.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="false"
          disabled
          title="Tampilan tab Riwayat menunggu desain UI/UX."
          className="inline-flex shrink-0 cursor-not-allowed items-center gap-2 border-b-2 border-transparent pb-3 text-sm font-medium whitespace-nowrap text-[var(--muted-foreground)] opacity-60"
        >
          Riwayat
        </button>
      </div>

      {lastDecision ? (
        <div
          role="status"
          className={
            lastDecision.decision === "approved"
              ? "rounded-xl border border-[var(--border)] bg-[var(--success-subtle)] px-4 py-3 text-sm text-[var(--success-subtle-foreground)]"
              : "rounded-xl border border-[var(--border)] bg-[var(--destructive-subtle)] px-4 py-3 text-sm text-[var(--destructive-subtle-foreground)]"
          }
        >
          <p className="font-semibold">
            Pengajuan {getLeaveEmployeeName(lastDecision.employeeCode)}{" "}
            {lastDecision.decision === "approved" ? "disetujui" : "ditolak"}.
          </p>
          {lastDecision.note ? (
            <p className="mt-0.5 text-xs">Catatan: {lastDecision.note}</p>
          ) : null}
        </div>
      ) : null}

      {pendingRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-10 text-center">
          <p className="text-sm font-medium text-[var(--foreground)]">
            Tidak ada pengajuan yang menunggu keputusan Anda.
          </p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Muat ulang halaman untuk mencoba kembali dari data awal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {pendingRequests.map((item) => {
            const employee = getSampleEmployeeByCode(item.employeeCode);
            const employeeName = employee?.fullName ?? item.employeeCode;
            const divisionName = employee
              ? getSampleDivisionName(employee.divisionCode)
              : "-";
            const approverName = getLeaveEmployeeName(item.approverCode);
            const workingDays = countWorkingDays(item.startDate, item.endDate);
            const dateRangeLabel = formatLeaveDateRange(
              item.startDate,
              item.endDate,
            );
            const isOwnRequest = item.employeeCode === SAMPLE_APPROVER_CODE;

            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    {getInitials(employeeName)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm leading-snug font-semibold break-words text-[var(--foreground)]">
                      {employeeName}
                    </h2>
                    <p className="text-xs break-words text-[var(--muted-foreground)]">
                      {divisionName}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                      <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                      <span className="break-words">{dateRangeLabel}</span>
                    </span>
                    <span className="inline-flex shrink-0 items-center rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-foreground)] tabular-nums">
                      {workingDays} hari kerja
                    </span>
                  </div>

                  <p className="text-sm break-words text-[var(--muted-foreground)]">
                    {item.reason}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Penyetuju: {approverName}
                  </p>
                </div>

                {isOwnRequest ? (
                  <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/50 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                    Pengajuan sendiri tidak dapat disetujui atau ditolak di
                    sini.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={(event) =>
                        openDecisionDialog(
                          item.id,
                          "approved",
                          event.currentTarget,
                        )
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                    >
                      <CheckIcon className="h-[18px] w-[18px]" />
                      Setujui
                    </button>
                    <button
                      type="button"
                      onClick={(event) =>
                        openDecisionDialog(
                          item.id,
                          "rejected",
                          event.currentTarget,
                        )
                      }
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--destructive)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--destructive)] transition-colors hover:bg-[var(--destructive-subtle)]"
                    >
                      <CloseIcon className="h-[18px] w-[18px]" />
                      Tolak
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/50 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
        Catatan: Contoh tampilan dengan sudut pandang {viewerName}. Keputusan
        baru simulasi di browser dan belum tersimpan ke server. Tab Riwayat
        menunggu desain UI/UX.
      </p>

      {activeAction && activeRequest ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
          onClick={() => closeDecisionDialog()}
        >
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="approval-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="relative z-10 max-h-[90dvh] w-full space-y-5 overflow-y-auto rounded-t-3xl border border-b-0 border-[var(--border)] bg-[var(--card)] px-5 pt-3 pb-6 shadow-xl sm:max-h-none sm:max-w-md sm:overflow-visible sm:rounded-3xl sm:border-b sm:p-6"
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-1 h-1 w-10 rounded-full bg-[var(--border)] sm:hidden"
            />
            <div className="flex items-start gap-3.5">
              <span
                aria-hidden="true"
                className={
                  isRejecting
                    ? "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--destructive-subtle)] text-[var(--destructive-subtle-foreground)]"
                    : "inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--success-subtle)] text-[var(--success-subtle-foreground)]"
                }
              >
                {isRejecting ? (
                  <XCircleIcon className="h-6 w-6" />
                ) : (
                  <CheckCircleIcon className="h-6 w-6" />
                )}
              </span>
              <div className="min-w-0">
                <h2
                  id="approval-dialog-title"
                  className="text-lg leading-snug font-bold text-[var(--foreground)]"
                >
                  {isRejecting
                    ? `Tolak izin ${activeEmployeeName}?`
                    : `Setujui izin ${activeEmployeeName}?`}
                </h2>
                <p className="mt-0.5 text-sm text-[var(--muted-foreground)]">
                  {isRejecting
                    ? `Beri alasan agar ${activeFirstName} bisa menyesuaikan rencana.`
                    : "Periksa ringkasan, lalu beri catatan bila perlu."}
                </p>
              </div>
            </div>

            <div className="space-y-2.5 rounded-2xl bg-[var(--muted)]/60 p-4">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  {getInitials(activeEmployeeName)}
                </span>
                <p className="text-sm font-semibold text-[var(--foreground)]">
                  {activeEmployeeName}
                </p>
              </div>
              <p className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
                <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                <span>
                  {activeDateRange}. {activeWorkingDays} hari kerja
                </span>
              </p>
              <p className="text-sm break-words text-[var(--muted-foreground)]">
                {activeRequest.reason}
              </p>
            </div>

            <form onSubmit={handleConfirm} noValidate className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="approval-dialog-note"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                >
                  Catatan
                  <span
                    className={
                      isRejecting
                        ? "text-xs font-medium text-[var(--destructive)]"
                        : "text-xs font-medium text-[var(--muted-foreground)]"
                    }
                  >
                    {isRejecting ? "wajib" : "opsional"}
                  </span>
                </label>
                <textarea
                  ref={noteInputRef}
                  id="approval-dialog-note"
                  rows={4}
                  value={note}
                  onChange={(event) => {
                    setNote(event.target.value);
                    setNoteError(null);
                  }}
                  placeholder={
                    isRejecting
                      ? "Tuliskan alasan penolakan."
                      : "Tambahkan catatan jika perlu."
                  }
                  aria-invalid={Boolean(noteError)}
                  aria-describedby={
                    noteError
                      ? "approval-dialog-note-error"
                      : "approval-dialog-note-helper"
                  }
                  className="w-full rounded-xl border border-[var(--input)] bg-[var(--card)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
                />
                {noteError ? (
                  <p
                    id="approval-dialog-note-error"
                    role="alert"
                    className="text-xs font-medium text-[var(--destructive)]"
                  >
                    {noteError}
                  </p>
                ) : (
                  <p
                    id="approval-dialog-note-helper"
                    className="text-xs text-[var(--muted-foreground)]"
                  >
                    {isRejecting
                      ? `Alasan penolakan wajib diisi. ${activeFirstName} akan melihatnya.`
                      : `${activeFirstName} akan melihat catatan ini di halaman Izin.`}
                  </p>
                )}
              </div>

              {isRejecting ? (
                <p className="flex items-center gap-2 text-xs text-[var(--foreground)]">
                  <InfoCircleIcon className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
                  <span>
                    {activeFirstName} bisa mengajukan izin baru setelah ditolak.
                  </span>
                </p>
              ) : null}

              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  className={
                    isRejecting
                      ? "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--destructive)] px-4 py-2.5 text-sm font-semibold text-[var(--destructive-foreground)] transition-opacity hover:opacity-90"
                      : "inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
                  }
                >
                  {isRejecting ? (
                    <>
                      <CloseIcon className="h-[18px] w-[18px]" />
                      Tolak izin
                    </>
                  ) : (
                    <>
                      <CheckIcon className="h-[18px] w-[18px]" />
                      Setujui izin
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => closeDecisionDialog()}
                  className="inline-flex w-full items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
