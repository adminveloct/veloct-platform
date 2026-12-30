"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarIcon, SendIcon, UploadIcon } from "@/components/icons";
import { useLeaveStore } from "./leave-store";
import {
  countWorkingDays,
  formatSingleDate,
  getApplicantWithApprover,
  getInitials,
} from "./types";

interface FormErrors {
  startDate?: string;
  endDate?: string;
  reason?: string;
}

export function LeaveForm() {
  const router = useRouter();
  const { submitRequest } = useLeaveStore();
  const { approver } = getApplicantWithApprover();

  const [startDate, setStartDate] = useState("2027-01-11");
  const [endDate, setEndDate] = useState("2027-01-12");
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const startDateInputRef = useRef<HTMLInputElement>(null);
  const endDateInputRef = useRef<HTMLInputElement>(null);

  function openDatePicker(input: HTMLInputElement | null) {
    if (!input) return;
    try {
      input.showPicker?.();
    } catch {
      input.focus();
    }
  }

  const approverName = approver?.fullName ?? "Atasan langsung";
  const approverPosition = approver?.position ?? "Atasan langsung";
  const approverInitials = getInitials(approverName);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: FormErrors = {};

    if (!startDate) {
      nextErrors.startDate = "Tanggal mulai wajib diisi.";
    }
    if (!endDate) {
      nextErrors.endDate = "Tanggal selesai wajib diisi.";
    } else if (startDate && endDate < startDate) {
      nextErrors.endDate = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
    } else if (startDate && countWorkingDays(startDate, endDate) === 0) {
      nextErrors.endDate =
        "Rentang tanggal harus mencakup minimal 1 hari kerja.";
    }
    if (!reason.trim()) {
      nextErrors.reason = "Alasan izin wajib diisi.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    submitRequest({
      startDate,
      endDate,
      reason: reason.trim(),
    });
    router.push("/leave");
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <span className="inline-flex items-center rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-foreground)]">
          Data contoh
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
          Izin
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Ajukan izin baru. Atasan langsung Anda yang memutuskan.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section
          aria-labelledby="leave-form-heading"
          className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6"
        >
          <h2
            id="leave-form-heading"
            className="text-lg font-semibold text-[var(--foreground)]"
          >
            Ajukan izin
          </h2>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor="leave-start-date"
                  className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs font-semibold text-[var(--foreground)] sm:gap-x-1.5 sm:text-sm"
                >
                  Tanggal mulai
                  <span className="text-[11px] font-medium text-[var(--destructive)] sm:text-xs">
                    wajib
                  </span>
                </label>
                <div className="relative flex w-full min-w-0 items-center gap-1.5 rounded-xl border border-[var(--input)] bg-[var(--card)] px-2.5 py-2.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-[var(--ring)] sm:gap-2.5 sm:px-3.5">
                  <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--muted-foreground)] sm:h-[18px] sm:w-[18px]" />
                  <span
                    className={
                      startDate
                        ? "truncate text-xs font-medium whitespace-nowrap text-[var(--foreground)] sm:text-sm"
                        : "truncate text-xs whitespace-nowrap text-[var(--muted-foreground)] sm:text-sm"
                    }
                  >
                    {startDate ? formatSingleDate(startDate) : "Pilih tanggal"}
                  </span>
                  <input
                    ref={startDateInputRef}
                    id="leave-start-date"
                    type="date"
                    value={startDate}
                    onClick={() => openDatePicker(startDateInputRef.current)}
                    onChange={(event) => {
                      setStartDate(event.target.value);
                      setErrors((prev) => ({
                        ...prev,
                        startDate: undefined,
                        endDate: undefined,
                      }));
                    }}
                    aria-invalid={Boolean(errors.startDate)}
                    aria-describedby={
                      errors.startDate ? "leave-start-date-error" : undefined
                    }
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:outline-none"
                  />
                </div>
                {errors.startDate ? (
                  <p
                    id="leave-start-date-error"
                    role="alert"
                    className="text-xs font-medium text-[var(--destructive)]"
                  >
                    {errors.startDate}
                  </p>
                ) : null}
              </div>

              <div className="min-w-0 space-y-1.5">
                <label
                  htmlFor="leave-end-date"
                  className="inline-flex flex-wrap items-center gap-x-1 gap-y-0.5 text-xs font-semibold text-[var(--foreground)] sm:gap-x-1.5 sm:text-sm"
                >
                  Tanggal selesai
                  <span className="text-[11px] font-medium text-[var(--destructive)] sm:text-xs">
                    wajib
                  </span>
                </label>
                <div className="relative flex w-full min-w-0 items-center gap-1.5 rounded-xl border border-[var(--input)] bg-[var(--card)] px-2.5 py-2.5 transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-[var(--ring)] sm:gap-2.5 sm:px-3.5">
                  <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--muted-foreground)] sm:h-[18px] sm:w-[18px]" />
                  <span
                    className={
                      endDate
                        ? "truncate text-xs font-medium whitespace-nowrap text-[var(--foreground)] sm:text-sm"
                        : "truncate text-xs whitespace-nowrap text-[var(--muted-foreground)] sm:text-sm"
                    }
                  >
                    {endDate ? formatSingleDate(endDate) : "Pilih tanggal"}
                  </span>
                  <input
                    ref={endDateInputRef}
                    id="leave-end-date"
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onClick={() => openDatePicker(endDateInputRef.current)}
                    onChange={(event) => {
                      setEndDate(event.target.value);
                      setErrors((prev) => ({ ...prev, endDate: undefined }));
                    }}
                    aria-invalid={Boolean(errors.endDate)}
                    aria-describedby={
                      errors.endDate ? "leave-end-date-error" : undefined
                    }
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:outline-none"
                  />
                </div>
                {errors.endDate ? (
                  <p
                    id="leave-end-date-error"
                    role="alert"
                    className="text-xs font-medium text-[var(--destructive)]"
                  >
                    {errors.endDate}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="leave-reason"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
              >
                Alasan
                <span className="text-xs font-medium text-[var(--destructive)]">
                  wajib
                </span>
              </label>
              <textarea
                id="leave-reason"
                rows={4}
                value={reason}
                onChange={(event) => {
                  setReason(event.target.value);
                  setErrors((prev) => ({ ...prev, reason: undefined }));
                }}
                placeholder="Tuliskan alasan pengajuan izin Anda."
                aria-invalid={Boolean(errors.reason)}
                aria-describedby={
                  errors.reason ? "leave-reason-error" : undefined
                }
                className="w-full rounded-lg border border-[var(--input)] bg-[var(--card)] px-3 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)]"
              />
              {errors.reason ? (
                <p
                  id="leave-reason-error"
                  role="alert"
                  className="text-xs font-medium text-[var(--destructive)]"
                >
                  {errors.reason}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                Lampiran
                <span className="text-xs font-medium text-[var(--muted-foreground)]">
                  opsional
                </span>
              </p>
              <div
                aria-disabled="true"
                className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/50 px-4 py-5 text-center"
              >
                <UploadIcon className="h-5 w-5 text-[var(--primary)] opacity-70" />
                <p className="mt-2 text-sm font-semibold text-[var(--foreground)]">
                  Pilih berkas atau seret ke sini
                </p>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  Google Drive belum terintegrasi. Fitur unggah belum aktif.
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)] transition-colors hover:bg-[var(--primary-hover)]"
              >
                <SendIcon className="h-4 w-4" />
                Kirim pengajuan
              </button>
              <Link
                href="/leave"
                className="inline-flex w-full items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
              >
                Batal
              </Link>
            </div>
          </form>
        </section>

        <div className="min-w-0 space-y-3">
          <aside
            aria-label="Informasi pengajuan izin"
            className="h-fit min-w-0 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6"
          >
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                Penerima pengajuan
              </p>
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)]"
                >
                  {approverInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                    {approverName}
                  </p>
                  <p className="truncate text-xs text-[var(--muted-foreground)]">
                    Atasan langsung. {approverPosition}
                  </p>
                </div>
              </div>
            </div>

            <hr className="border-[var(--border)]" />

            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                Setelah dikirim
              </p>
              <ol className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)] tabular-nums">
                    1
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Anda kirim pengajuan
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Status di halaman Izin: Menunggu.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)] tabular-nums">
                    2
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      {approverName} memutuskan
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Setuju atau tolak, disertai catatan.
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)] tabular-nums">
                    3
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)]">
                      Izin masuk Google Calendar
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Hanya bila disetujui. Belum terintegrasi.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </aside>

          <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--muted)]/50 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
            Catatan: Ini contoh tampilan. Pengajuan baru simulasi di browser dan
            belum tersimpan ke server.
          </p>
        </div>
      </div>
    </div>
  );
}
