"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircleIcon,
  ChevronLeftIcon,
  ExternalLinkIcon,
  FolderIcon,
  FolderOpenIcon,
  HistoryIcon,
  LogOutIcon,
  PencilIcon,
  RefreshCwIcon,
  UserXIcon,
} from "@/components/icons";
import { EmployeeStatusBadge, EmploymentTypeBadge } from "./employee-badges";
import { useEmployeeStore } from "./employee-store";
import {
  EMPLOYMENT_TYPE_LABELS,
  ROLE_LABELS,
  formatDateId,
  getInitials,
} from "./types";

interface EmployeeDetailProps {
  employeeId: string;
}

type DetailTab = "profile" | "employment" | "documents" | "history";

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: "profile", label: "Profil" },
  { id: "employment", label: "Kepegawaian" },
  { id: "documents", label: "Dokumen" },
  { id: "history", label: "Riwayat perubahan" },
];

export function EmployeeDetail({ employeeId }: EmployeeDetailProps) {
  const {
    getEmployeeById,
    getDivisionName,
    getPositionName,
    getManagerName,
    toggleEmployeeStatus,
  } = useEmployeeStore();

  const [activeTab, setActiveTab] = useState<DetailTab>("profile");
  const [isDeactivateModalOpen, setIsDeactivateModalOpen] = useState(false);
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const cancelModalButtonRef = useRef<HTMLButtonElement>(null);
  const confirmModalButtonRef = useRef<HTMLButtonElement>(null);
  const wasModalOpenRef = useRef(false);

  useEffect(() => {
    if (isDeactivateModalOpen) {
      cancelModalButtonRef.current?.focus();
    } else if (wasModalOpenRef.current) {
      statusButtonRef.current?.focus();
    }
    wasModalOpenRef.current = isDeactivateModalOpen;
  }, [isDeactivateModalOpen]);

  useEffect(() => {
    if (!isDeactivateModalOpen) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDeactivateModalOpen(false);
        return;
      }
      if (event.key === "Tab") {
        const first = cancelModalButtonRef.current;
        const last = confirmModalButtonRef.current;
        if (!first || !last) {
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeactivateModalOpen]);

  const employee = getEmployeeById(employeeId);

  if (!employee) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Karyawan tidak ditemukan
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Data karyawan dengan ID tersebut tidak tersedia atau sudah dihapus.
        </p>
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-medium text-[var(--primitives-neutral-700)] hover:bg-[var(--primitives-neutral-100)] dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronLeftIcon />
          <span>Kembali ke Data Karyawan</span>
        </Link>
      </div>
    );
  }

  const manager = employee.managerId
    ? getEmployeeById(employee.managerId)
    : undefined;
  const divisionName = getDivisionName(employee.divisionId);
  const positionName = getPositionName(employee.positionId);
  const firstName =
    employee.fullName.trim().split(/\s+/)[0] ?? employee.fullName;
  const isActive = employee.status === "active";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <Link
          href="/employees"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--primitives-indigo-600)] hover:underline dark:text-indigo-300"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span>Data Karyawan</span>
        </Link>
      </div>

      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-4 sm:items-center">
          <span
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[var(--primitives-indigo-100)] text-xl font-bold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
          >
            {getInitials(employee.fullName)}
          </span>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)] sm:text-3xl">
              {employee.fullName}
            </h1>
            <p className="text-sm text-[var(--muted-foreground)]">
              {positionName}. {divisionName}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <EmployeeStatusBadge status={employee.status} />
              <EmploymentTypeBadge type={employee.employmentType} />
              <span className="inline-flex items-center rounded-full bg-[var(--primitives-neutral-200)] px-3 py-1 text-xs font-semibold text-[var(--primitives-neutral-700)] dark:bg-zinc-800 dark:text-zinc-300">
                {ROLE_LABELS[employee.roleCode]}
              </span>
            </div>
          </div>
        </div>

        <div className="grid w-full grid-cols-2 gap-2.5 lg:flex lg:w-auto lg:items-center">
          <Link
            href={`/employees/${employee.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--primitives-neutral-100)] dark:hover:bg-zinc-800"
          >
            <PencilIcon />
            <span>Ubah data</span>
          </Link>

          <button
            ref={statusButtonRef}
            type="button"
            onClick={() => {
              if (isActive) {
                setIsDeactivateModalOpen(true);
              } else {
                toggleEmployeeStatus(employee.id);
              }
            }}
            className={
              isActive
                ? "inline-flex items-center justify-center gap-2 rounded-lg border-[1.5px] border-[var(--primitives-red-700)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--primitives-red-700)] transition-colors hover:bg-[var(--primitives-red-50)] dark:hover:bg-red-950/40"
                : "inline-flex items-center justify-center gap-2 rounded-lg border-[1.5px] border-[var(--primitives-green-700)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--primitives-green-700)] transition-colors hover:bg-[var(--primitives-green-100)] dark:hover:bg-emerald-950/40"
            }
          >
            <UserXIcon />
            <span>{isActive ? "Nonaktifkan" : "Aktifkan"}</span>
          </button>
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Bagian detail karyawan"
        className="flex scrollbar-none justify-between gap-3 overflow-x-auto border-b border-[var(--border)] sm:justify-start sm:gap-6"
      >
        {DETAIL_TABS.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={
                isSelected
                  ? "-mb-px border-b-2 border-[var(--primitives-indigo-600)] pb-3 text-xs font-semibold whitespace-nowrap text-[var(--primitives-indigo-600)] sm:text-sm dark:border-indigo-400 dark:text-indigo-300"
                  : "pb-3 text-xs font-medium whitespace-nowrap text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] sm:text-sm"
              }
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "profile" ? (
        <div className="grid items-start gap-5 lg:grid-cols-3">
          <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h2 className="mb-5 text-base font-bold text-[var(--foreground)]">
              Data pribadi
            </h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Nama lengkap
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {employee.fullName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Email kerja
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {employee.email}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Telepon
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {employee.phone ?? "-"}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Bergabung
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {formatDateId(employee.joinDate)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <h2 className="mb-5 text-base font-bold text-[var(--foreground)]">
              Kepegawaian
            </h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Status kerja
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {EMPLOYMENT_TYPE_LABELS[employee.employmentType]}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Divisi
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {divisionName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Jabatan
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {positionName}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Atasan langsung
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-[var(--foreground)]">
                  {manager ? (
                    <Link
                      href={`/employees/${manager.id}`}
                      className="inline-flex items-center gap-2 hover:text-[var(--primitives-indigo-600)] hover:underline dark:hover:text-indigo-300"
                    >
                      <span
                        aria-hidden="true"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--primitives-indigo-100)] text-[10px] font-semibold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
                      >
                        {getInitials(manager.fullName)}
                      </span>
                      <span>{manager.fullName}</span>
                    </Link>
                  ) : (
                    getManagerName(employee.managerId)
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-semibold tracking-wider text-[var(--muted-foreground)] uppercase">
                  Peran
                </dt>
                <dd className="mt-1 text-sm font-medium text-[var(--foreground)]">
                  {ROLE_LABELS[employee.roleCode]}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--primitives-indigo-100)] text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
                >
                  <FolderOpenIcon />
                </span>
                <div className="min-w-0 leading-tight">
                  <h2 className="text-sm font-bold text-[var(--foreground)]">
                    Folder Google Drive
                  </h2>
                  <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
                    {employee.fullName} - VeloCT
                  </p>
                </div>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--primitives-green-100)] px-2.5 py-1 text-xs font-semibold text-[var(--primitives-green-700)] dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircleIcon />
                <span>Dibuat</span>
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Dipakai untuk dokumen kepegawaian dan lampiran izin. Hanya{" "}
              {firstName} dan Admin HR yang dapat membuka folder ini.
            </p>

            <button
              type="button"
              disabled
              title="Integrasi Google Drive akan tersedia pada tahap berikutnya"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--primitives-neutral-100)] disabled:cursor-not-allowed disabled:opacity-80 dark:hover:bg-zinc-800"
            >
              <ExternalLinkIcon />
              <span>Buka folder</span>
            </button>

            <p className="mt-4 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <HistoryIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{employee.lastUpdatedNote}</span>
            </p>
          </section>
        </div>
      ) : null}

      {activeTab === "employment" ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <h2 className="text-base font-bold text-[var(--foreground)]">
            Kepegawaian
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Detail kepegawaian lanjutan akan ditampilkan di sini. Masih dalam
            pengembangan.
          </p>
        </section>
      ) : null}

      {activeTab === "documents" ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <h2 className="text-base font-bold text-[var(--foreground)]">
            Dokumen
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Daftar dokumen kepegawaian dari Google Drive akan ditampilkan di
            sini.
          </p>
        </section>
      ) : null}

      {activeTab === "history" ? (
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
          <h2 className="text-base font-bold text-[var(--foreground)]">
            Riwayat perubahan
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            {employee.lastUpdatedNote}.
          </p>
        </section>
      ) : null}

      {isDeactivateModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <div
            aria-hidden="true"
            onClick={() => setIsDeactivateModalOpen(false)}
            className="fixed inset-0 bg-zinc-950/45"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="deactivate-dialog-title"
            className="relative z-10 max-h-[calc(100dvh-2rem)] w-full max-w-[540px] overflow-y-auto rounded-3xl bg-[var(--card)] p-5 shadow-xl sm:p-7"
          >
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#FCECE9] text-[var(--primitives-red-700)] dark:bg-red-950/60 dark:text-red-300"
              >
                <UserXIcon className="h-6 w-6" />
              </span>
              <div className="space-y-1.5">
                <h2
                  id="deactivate-dialog-title"
                  className="text-2xl font-bold tracking-tight text-[var(--foreground)]"
                >
                  Nonaktifkan {employee.fullName}?
                </h2>
                <p className="text-base text-[var(--muted-foreground)]">
                  Pastikan karyawan ini memang berhenti atau keluar.
                </p>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-[var(--secondary)] px-5 py-5 dark:bg-zinc-900">
              <ul className="space-y-3 text-[15px] leading-relaxed text-[var(--primitives-neutral-700)] dark:text-zinc-300">
                <li className="flex items-start gap-3">
                  <LogOutIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primitives-neutral-700)] dark:text-zinc-300" />
                  <span>
                    {firstName} tidak dapat masuk ke platform. Sesi yang sedang
                    aktif diputus.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <FolderIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primitives-neutral-700)] dark:text-zinc-300" />
                  <span>
                    Akses ke folder Google Drive karyawan dan proyek dicabut.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <HistoryIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primitives-neutral-700)] dark:text-zinc-300" />
                  <span>
                    Data presensi, izin, laporan harian, dan dokumen tetap
                    tersimpan sebagai arsip.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <RefreshCwIcon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primitives-neutral-700)] dark:text-zinc-300" />
                  <span>Admin HR dapat mengaktifkan kembali kapan saja.</span>
                </li>
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                ref={cancelModalButtonRef}
                type="button"
                onClick={() => setIsDeactivateModalOpen(false)}
                className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--primitives-neutral-100)] dark:hover:bg-zinc-800"
              >
                Batal
              </button>
              <button
                ref={confirmModalButtonRef}
                type="button"
                onClick={() => {
                  toggleEmployeeStatus(employee.id);
                  setIsDeactivateModalOpen(false);
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--primitives-red-700)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:opacity-90"
              >
                <UserXIcon />
                <span>Nonaktifkan</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
