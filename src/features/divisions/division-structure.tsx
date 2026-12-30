"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRightIcon,
  CornerDownRightIcon,
  FolderIcon,
  PlusIcon,
} from "@/components/icons";
import { EmployeeSectionTabs } from "@/features/employees/employee-section-tabs";
import { getInitials } from "@/features/employees/types";
import { useDivisionStore } from "./division-store";
import {
  flattenDivisionTree,
  getMaxTreeDepth,
  getSubtreeMemberCount,
  toEmployeeHrefId,
} from "./types";

const DEFAULT_SELECTED_CODE = "TEK-CLD";

export function DivisionStructure() {
  const { divisions, directMemberCounts, getEmployeeByCode, getDirectMembers } =
    useDivisionStore();

  const [selectedCode, setSelectedCode] = useState<string>(
    DEFAULT_SELECTED_CODE,
  );

  const treeNodes = useMemo(() => flattenDivisionTree(divisions), [divisions]);
  const maxDepth = useMemo(() => getMaxTreeDepth(treeNodes), [treeNodes]);

  const selectedDivision = useMemo(
    () => divisions.find((item) => item.code === selectedCode) ?? divisions[0],
    [divisions, selectedCode],
  );

  const parentDivision = selectedDivision?.parentCode
    ? divisions.find((item) => item.code === selectedDivision.parentCode)
    : undefined;
  const selectedLead = selectedDivision
    ? getEmployeeByCode(selectedDivision.leadCode)
    : undefined;
  const directMembers = selectedDivision
    ? getDirectMembers(selectedDivision.code)
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-5 lg:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
              Data Karyawan
            </h1>
            <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-foreground)]">
              Data contoh
            </span>
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            Struktur divisi, jabatan, dan atasan langsung.
          </p>
        </div>

        <button
          type="button"
          disabled
          title="Form tambah divisi menunggu desain UI/UX"
          className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-3 text-sm font-semibold text-[var(--primary-foreground)] opacity-60 sm:w-auto sm:rounded-lg sm:py-2.5 sm:font-medium"
        >
          <PlusIcon className="shrink-0" />
          <span>Tambah divisi</span>
        </button>
      </div>

      <EmployeeSectionTabs active="divisions" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(320px,1fr)]">
        <section
          aria-label="Daftar struktur divisi"
          className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 sm:p-5"
        >
          <div className="mb-3 space-y-0.5 px-2">
            <h2 className="text-base font-bold text-[var(--foreground)]">
              Divisi
            </h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              {maxDepth} level. Jumlah level tidak dikunci.
            </p>
          </div>

          <ul className="space-y-1">
            {treeNodes.map((node) => {
              const isSelected = selectedDivision?.code === node.code;
              const lead = getEmployeeByCode(node.leadCode);
              const memberCount = getSubtreeMemberCount(
                divisions,
                node.code,
                directMemberCounts,
              );
              const paddingLeft = 10 + node.depth * 14;

              return (
                <li key={node.code}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedCode(node.code)}
                    style={{ paddingLeft }}
                    className={
                      isSelected
                        ? "flex w-full min-w-0 items-start justify-between gap-2 rounded-lg bg-[var(--accent)] py-2.5 pr-3 text-left text-[var(--accent-foreground)] transition-colors sm:gap-3"
                        : "flex w-full min-w-0 items-start justify-between gap-2 rounded-lg py-2.5 pr-3 text-left text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]/60 sm:gap-3"
                    }
                  >
                    <span className="flex min-w-0 items-start gap-2.5">
                      {node.depth === 0 ? (
                        <FolderIcon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[var(--primary)]" />
                      ) : (
                        <CornerDownRightIcon
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isSelected
                              ? "text-[var(--accent-foreground)]"
                              : "text-[var(--muted-foreground)]"
                          }`}
                        />
                      )}
                      <span
                        className={`min-w-0 text-sm leading-snug break-words ${
                          node.depth === 0 || isSelected
                            ? "font-semibold"
                            : "font-medium"
                        }`}
                      >
                        {node.name}
                      </span>
                    </span>

                    <span className="mt-0.5 flex shrink-0 items-center gap-3">
                      {lead ? (
                        <span className="hidden max-w-[130px] truncate text-xs text-[var(--muted-foreground)] sm:inline">
                          {lead.fullName}
                        </span>
                      ) : null}
                      <span className="min-w-[1.25rem] text-right text-xs font-semibold text-[var(--foreground)] tabular-nums">
                        {memberCount}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        {selectedDivision ? (
          <section
            aria-label="Detail divisi terpilih"
            className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div className="min-w-0 space-y-0.5">
                <h2 className="text-lg font-bold text-[var(--foreground)]">
                  {selectedDivision.name}
                </h2>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {parentDivision
                    ? `Bagian dari ${parentDivision.name}`
                    : "Divisi utama"}
                </p>
              </div>
              <button
                type="button"
                disabled
                title="Form ubah divisi menunggu desain UI/UX"
                className="inline-flex shrink-0 cursor-not-allowed items-center gap-0.5 text-xs font-semibold text-[var(--primary)] opacity-60"
              >
                <span>Ubah</span>
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 border-b border-[var(--border)] py-4">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)]"
              >
                {selectedLead ? getInitials(selectedLead.fullName) : "—"}
              </span>
              <div className="min-w-0">
                <p className="text-xs text-[var(--muted-foreground)]">
                  Atasan / Lead
                </p>
                <p className="truncate text-sm font-semibold text-[var(--foreground)]">
                  {selectedLead ? selectedLead.fullName : "Belum ditetapkan"}
                </p>
              </div>
            </div>

            <div className="space-y-3 border-b border-[var(--border)] py-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[var(--foreground)]">
                  Jabatan
                </h3>
                <button
                  type="button"
                  disabled
                  title="Form tambah jabatan menunggu desain UI/UX"
                  className="inline-flex cursor-not-allowed items-center gap-0.5 text-xs font-semibold text-[var(--primary)] opacity-60"
                >
                  <span>Tambah</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>

              {selectedDivision.positions.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">
                  Belum ada jabatan yang ditetapkan untuk divisi ini.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {selectedDivision.positions.map((position) => (
                    <span
                      key={position}
                      className="inline-flex items-center rounded-full bg-[var(--muted)] px-3 py-1 text-xs font-semibold text-[var(--foreground)]"
                    >
                      {position}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4">
              <div className="space-y-0.5">
                <h3 className="text-base font-bold text-[var(--foreground)]">
                  Anggota langsung
                </h3>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {directMembers.length} orang.
                </p>
              </div>

              {directMembers.length === 0 ? (
                <p className="text-xs text-[var(--muted-foreground)]">
                  Belum ada anggota langsung di divisi ini.
                </p>
              ) : (
                <ul className="divide-y divide-[var(--border)]">
                  {directMembers.map((member) => {
                    const manager = getEmployeeByCode(member.managerCode);
                    return (
                      <li
                        key={member.code}
                        className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-1 last:pb-0"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-semibold text-[var(--accent-foreground)]"
                          >
                            {getInitials(member.fullName)}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/employees/${toEmployeeHrefId(member.code)}`}
                              className="block truncate text-sm font-semibold text-[var(--foreground)] hover:text-[var(--primary)] hover:underline"
                            >
                              {member.fullName}
                            </Link>
                            <p className="truncate text-xs text-[var(--muted-foreground)]">
                              {member.position}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs text-[var(--muted-foreground)]">
                          Atasan: {manager ? manager.fullName : "-"}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
