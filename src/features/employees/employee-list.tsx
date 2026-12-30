"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DotsHorizontalIcon,
  FilterIcon,
  PencilIcon,
  SearchIcon,
  UserPlusIcon,
} from "@/components/icons";
import { EmployeeStatusBadge, EmploymentTypeBadge } from "./employee-badges";
import { EmployeeSectionTabs } from "./employee-section-tabs";
import { useEmployeeStore } from "./employee-store";
import {
  EMPLOYEE_STATUS_LABELS,
  EMPLOYEE_STATUS_OPTIONS,
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_OPTIONS,
  getInitials,
  type EmployeeStatus,
  type EmploymentType,
} from "./types";

const PAGE_SIZE = 8;

export function EmployeeList() {
  const {
    employees,
    divisions,
    getDivisionName,
    getPositionName,
    getManagerName,
  } = useEmployeeStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [employmentTypeFilter, setEmploymentTypeFilter] = useState<
    EmploymentType | "all"
  >("all");
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | "all">(
    "all",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const activeCount = useMemo(
    () => employees.filter((employee) => employee.status === "active").length,
    [employees],
  );
  const inactiveCount = employees.length - activeCount;

  const filteredEmployees = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return employees.filter((employee) => {
      if (divisionFilter !== "all" && employee.divisionId !== divisionFilter) {
        return false;
      }
      if (
        employmentTypeFilter !== "all" &&
        employee.employmentType !== employmentTypeFilter
      ) {
        return false;
      }
      if (statusFilter !== "all" && employee.status !== statusFilter) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        employee.fullName.toLowerCase().includes(query) ||
        employee.email.toLowerCase().includes(query) ||
        employee.employeeCode.toLowerCase().includes(query)
      );
    });
  }, [
    employees,
    searchQuery,
    divisionFilter,
    employmentTypeFilter,
    statusFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / PAGE_SIZE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedEmployees = filteredEmployees.slice(
    startIndex,
    startIndex + PAGE_SIZE,
  );

  const displayStart = filteredEmployees.length === 0 ? 0 : startIndex + 1;
  const displayEnd = Math.min(startIndex + PAGE_SIZE, filteredEmployees.length);

  const activeFilterCount =
    (divisionFilter !== "all" ? 1 : 0) +
    (employmentTypeFilter !== "all" ? 1 : 0) +
    (statusFilter !== "all" ? 1 : 0);

  function resetFilters() {
    setSearchQuery("");
    setDivisionFilter("all");
    setEmploymentTypeFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5 lg:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
            Data Karyawan
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            {activeCount} karyawan aktif, {inactiveCount} nonaktif.
          </p>
        </div>

        <Link
          href="/employees/new"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primitives-indigo-600)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--primitives-indigo-700)] sm:w-auto sm:rounded-lg sm:py-2.5 sm:font-medium"
        >
          <UserPlusIcon className="shrink-0" />
          <span>Tambah karyawan</span>
        </Link>
      </div>

      <EmployeeSectionTabs active="employees" />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex flex-1 items-center gap-2.5">
          <div className="relative flex-1">
            <label htmlFor="employee-search" className="sr-only">
              Cari nama atau email
            </label>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
            <input
              id="employee-search"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari nama atau email"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none lg:rounded-lg"
            />
          </div>

          <button
            type="button"
            aria-label="Filter karyawan"
            aria-expanded={isMobileFiltersOpen}
            onClick={() => setIsMobileFiltersOpen((open) => !open)}
            className="relative inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-100)] lg:hidden dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <FilterIcon />
            {activeFilterCount > 0 ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--primitives-indigo-600)]"
              />
            ) : null}
          </button>
        </div>

        <div
          className={`${isMobileFiltersOpen ? "grid" : "hidden"} grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:shrink-0`}
        >
          <div className="relative">
            <select
              aria-label="Filter divisi"
              value={divisionFilter}
              onChange={(event) => {
                setDivisionFilter(event.target.value);
                setCurrentPage(1);
              }}
              className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-3.5 text-sm font-medium text-[var(--primitives-neutral-700)] focus:border-[var(--primitives-indigo-600)] focus:outline-none dark:text-zinc-200"
            >
              <option value="all">Divisi: Semua</option>
              {divisions.map((division) => (
                <option key={division.id} value={division.id}>
                  Divisi: {division.name}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
          </div>

          <div className="relative">
            <select
              aria-label="Filter status kerja"
              value={employmentTypeFilter}
              onChange={(event) => {
                setEmploymentTypeFilter(
                  event.target.value as EmploymentType | "all",
                );
                setCurrentPage(1);
              }}
              className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-3.5 text-sm font-medium text-[var(--primitives-neutral-700)] focus:border-[var(--primitives-indigo-600)] focus:outline-none dark:text-zinc-200"
            >
              <option value="all">Status kerja: Semua</option>
              {EMPLOYMENT_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  Status kerja: {EMPLOYMENT_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
          </div>

          <div className="relative">
            <select
              aria-label="Filter status akun"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value as EmployeeStatus | "all");
                setCurrentPage(1);
              }}
              className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-3.5 text-sm font-medium text-[var(--primitives-neutral-700)] focus:border-[var(--primitives-indigo-600)] focus:outline-none dark:text-zinc-200"
            >
              <option value="all">Status akun: Semua</option>
              {EMPLOYEE_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  Status akun: {EMPLOYEE_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
          </div>
        </div>
      </div>

      {paginatedEmployees.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center">
          <p className="text-sm font-medium text-[var(--foreground)]">
            Tidak ada karyawan yang cocok dengan filter saat ini.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--primitives-neutral-700)] hover:bg-[var(--primitives-neutral-100)] dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {paginatedEmployees.map((employee) => (
              <Link
                key={employee.id}
                href={`/employees/${employee.id}`}
                className="block rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 transition-colors hover:border-[var(--primitives-neutral-300)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--primitives-indigo-100)] text-sm font-semibold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
                    >
                      {getInitials(employee.fullName)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-bold text-[var(--foreground)]">
                        {employee.fullName}
                      </p>
                      <p className="truncate text-xs text-[var(--muted-foreground)]">
                        {getPositionName(employee.positionId)}
                      </p>
                    </div>
                  </div>
                  <ChevronRightIcon className="shrink-0 text-[var(--muted-foreground)]" />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <EmploymentTypeBadge type={employee.employmentType} />
                  <EmployeeStatusBadge status={employee.status} />
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {getDivisionName(employee.divisionId)}
                  </span>
                </div>
              </Link>
            ))}

            <div className="flex items-center justify-between pt-2 text-xs text-[var(--muted-foreground)]">
              <p>
                Menampilkan {displayStart} sampai {displayEnd} dari{" "}
                {filteredEmployees.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  aria-label="Halaman sebelumnya (mobile)"
                  className="rounded-md p-1 text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-100)] disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ChevronLeftIcon />
                </button>
                <span className="px-1 font-semibold text-[var(--foreground)]">
                  {safePage}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  aria-label="Halaman berikutnya (mobile)"
                  className="rounded-md p-1 text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-100)] disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ChevronRightIcon />
                </button>
              </div>
            </div>
          </div>

          <div className="hidden overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[12px] font-semibold tracking-wider text-[var(--primitives-neutral-600)] uppercase dark:text-zinc-400">
                    <th scope="col" className="px-6 py-4">
                      Karyawan
                    </th>
                    <th scope="col" className="px-4 py-4">
                      Divisi
                    </th>
                    <th scope="col" className="px-4 py-4">
                      Jabatan
                    </th>
                    <th scope="col" className="px-4 py-4">
                      Atasan Langsung
                    </th>
                    <th scope="col" className="px-4 py-4">
                      Status Kerja
                    </th>
                    <th scope="col" className="px-4 py-4">
                      Akun
                    </th>
                    <th scope="col" className="px-6 py-4 text-right">
                      <span className="sr-only">Aksi</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {paginatedEmployees.map((employee) => (
                    <tr
                      key={employee.id}
                      className="transition-colors hover:bg-[var(--primitives-neutral-50)] dark:hover:bg-zinc-800/40"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--primitives-indigo-100)] text-[12px] font-semibold text-[var(--primitives-indigo-600)] dark:bg-indigo-950/70 dark:text-indigo-300"
                          >
                            {getInitials(employee.fullName)}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/employees/${employee.id}`}
                              className="block truncate text-[14px] font-semibold text-[var(--foreground)] hover:text-[var(--primitives-indigo-600)] hover:underline dark:hover:text-indigo-300"
                            >
                              {employee.fullName}
                            </Link>
                            <p className="truncate text-[12px] text-[var(--muted-foreground)]">
                              {employee.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-[14px] text-[var(--primitives-neutral-700)] dark:text-zinc-300">
                        {getDivisionName(employee.divisionId)}
                      </td>
                      <td className="px-4 py-4 text-[14px] text-[var(--primitives-neutral-700)] dark:text-zinc-300">
                        {getPositionName(employee.positionId)}
                      </td>
                      <td className="px-4 py-4 text-[14px] text-[var(--primitives-neutral-700)] dark:text-zinc-300">
                        {getManagerName(employee.managerId)}
                      </td>
                      <td className="px-4 py-4">
                        <EmploymentTypeBadge type={employee.employmentType} />
                      </td>
                      <td className="px-4 py-4">
                        <EmployeeStatusBadge status={employee.status} />
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/employees/${employee.id}/edit`}
                            aria-label={`Ubah ${employee.fullName}`}
                            title="Ubah data"
                            className="rounded-md p-1.5 text-[var(--primitives-neutral-600)] transition-colors hover:bg-[var(--primitives-neutral-100)] hover:text-[var(--primitives-indigo-600)] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-indigo-300"
                          >
                            <PencilIcon />
                          </Link>
                          <Link
                            href={`/employees/${employee.id}`}
                            aria-label={`Detail ${employee.fullName}`}
                            title="Lihat detail"
                            className="rounded-md p-1.5 text-[var(--primitives-neutral-600)] transition-colors hover:bg-[var(--primitives-neutral-100)] hover:text-[var(--foreground)] dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                          >
                            <DotsHorizontalIcon />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-2 border-t border-[var(--border)] px-6 py-3.5 text-[12px] text-[var(--muted-foreground)] sm:flex-row">
              <p>
                Menampilkan {displayStart} sampai {displayEnd} dari{" "}
                {filteredEmployees.length}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  aria-label="Halaman sebelumnya"
                  className="rounded-md p-1 text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-100)] disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ChevronLeftIcon />
                </button>
                <span className="px-1 text-[12px] font-semibold text-[var(--foreground)]">
                  {safePage}/{totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  aria-label="Halaman berikutnya"
                  className="rounded-md p-1 text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-100)] disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <ChevronRightIcon />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
