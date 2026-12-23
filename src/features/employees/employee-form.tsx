"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  MailIcon,
  PhoneIcon,
  UserIcon,
} from "@/components/icons";
import { useEmployeeStore } from "./employee-store";
import {
  EMPLOYMENT_TYPE_LABELS,
  EMPLOYMENT_TYPE_OPTIONS,
  ROLE_OPTIONS,
  type EmployeeRecord,
  type EmploymentType,
  type RoleCode,
} from "./types";

interface EmployeeFormProps {
  mode: "create" | "edit";
  employee?: EmployeeRecord;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  divisionId?: string;
  positionId?: string;
  joinDate?: string;
  endDate?: string;
}

export function EmployeeForm({ mode, employee }: EmployeeFormProps) {
  const router = useRouter();
  const { employees, divisions, positions, createEmployee, updateEmployee } =
    useEmployeeStore();

  const isCreate = mode === "create";

  const [fullName, setFullName] = useState(employee?.fullName ?? "");
  const [email, setEmail] = useState(employee?.email ?? "");
  const [phone, setPhone] = useState(employee?.phone ?? "");
  const [divisionId, setDivisionId] = useState(employee?.divisionId ?? "");
  const [positionId, setPositionId] = useState(employee?.positionId ?? "");
  const [managerId, setManagerId] = useState(employee?.managerId ?? "");
  const [employmentType, setEmploymentType] = useState<EmploymentType>(
    employee?.employmentType ?? "permanent",
  );
  const [joinDate, setJoinDate] = useState(employee?.joinDate ?? "");
  const [endDate, setEndDate] = useState(employee?.endDate ?? "");
  const [roleCode, setRoleCode] = useState<RoleCode>(
    employee?.roleCode ?? "EMPLOYEE",
  );
  const [errors, setErrors] = useState<FormErrors>({});

  const managerOptions = employee
    ? employees.filter((candidate) => candidate.id !== employee.id)
    : employees;
  const requiresEndDate = employmentType !== "permanent";

  function validate(): FormErrors {
    const nextErrors: FormErrors = {};
    if (!fullName.trim()) {
      nextErrors.fullName = "Nama lengkap wajib diisi.";
    }
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email kerja wajib diisi.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Format email tidak valid.";
    }
    if (!divisionId) {
      nextErrors.divisionId = "Divisi wajib dipilih.";
    }
    if (!positionId) {
      nextErrors.positionId = "Jabatan wajib dipilih.";
    }
    if (!joinDate) {
      nextErrors.joinDate = "Tanggal mulai wajib diisi.";
    }
    if (requiresEndDate) {
      if (!endDate) {
        nextErrors.endDate = "Tanggal berakhir kontrak wajib diisi.";
      } else if (joinDate && endDate < joinDate) {
        nextErrors.endDate =
          "Tanggal berakhir kontrak tidak boleh sebelum tanggal mulai.";
      }
    }
    return nextErrors;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() ? phone.trim() : null,
      divisionId: divisionId || null,
      positionId: positionId || null,
      managerId: managerId || null,
      employmentType,
      status: employee?.status ?? ("active" as const),
      joinDate,
      endDate: requiresEndDate ? endDate : null,
      roleCode,
    };

    if (isCreate) {
      const created = createEmployee(payload);
      router.push(`/employees/${created.id}`);
      return;
    }

    if (employee) {
      updateEmployee(employee.id, payload);
      router.push(`/employees/${employee.id}`);
    }
  }

  const cancelHref =
    !isCreate && employee ? `/employees/${employee.id}` : "/employees";

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-3">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--primitives-indigo-600)] hover:underline dark:text-indigo-300"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          <span>Data Karyawan</span>
        </Link>

        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
            {isCreate ? "Tambah Karyawan" : "Ubah Data Karyawan"}
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            {isCreate
              ? "Folder Google Drive karyawan dibuat otomatis setelah data disimpan."
              : "Perubahan berlaku setelah disimpan. Folder Google Drive tidak berubah."}
          </p>
        </div>
      </div>

      <form noValidate onSubmit={handleSubmit} className="space-y-6">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-5">
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
              <h2 className="mb-5 text-base font-bold text-[var(--foreground)]">
                Identitas
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <label
                    htmlFor="full-name"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                  >
                    <span>Nama lengkap</span>
                    <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                      wajib
                    </span>
                  </label>
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(event) => {
                      setFullName(event.target.value);
                      if (errors.fullName) {
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }
                    }}
                    placeholder="Nama lengkap karyawan"
                    aria-invalid={Boolean(errors.fullName)}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                  />
                  {errors.fullName ? (
                    <p
                      role="alert"
                      className="text-xs text-[var(--primitives-red-700)]"
                    >
                      {errors.fullName}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                  >
                    <span>Email kerja</span>
                    <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                      wajib
                    </span>
                  </label>
                  <div className="relative">
                    <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="nama@veloct.co.id"
                      aria-invalid={Boolean(errors.email)}
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                    />
                  </div>
                  {errors.email ? (
                    <p
                      role="alert"
                      className="text-xs text-[var(--primitives-red-700)]"
                    >
                      {errors.email}
                    </p>
                  ) : (
                    <p className="text-xs text-[var(--muted-foreground)]">
                      Umumnya alamat @veloct.co.id.
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="phone"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                  >
                    <span>Telepon</span>
                    <span className="text-xs font-normal text-[var(--muted-foreground)]">
                      opsional
                    </span>
                  </label>
                  <div className="relative">
                    <PhoneIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <input
                      id="phone"
                      type="tel"
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      placeholder="0812 0000 0000"
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
              <h2 className="mb-5 text-base font-bold text-[var(--foreground)]">
                Kepegawaian
              </h2>
              <div className="space-y-4">
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]">
                    <span>Status kerja</span>
                    <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                      wajib
                    </span>
                  </p>
                  <div
                    role="group"
                    aria-label="Status kerja"
                    className="grid grid-cols-4 gap-2 sm:gap-2.5"
                  >
                    {EMPLOYMENT_TYPE_OPTIONS.map((type) => {
                      const isSelected = employmentType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setEmploymentType(type);
                            if (type === "permanent" && errors.endDate) {
                              setErrors((prev) => ({
                                ...prev,
                                endDate: undefined,
                              }));
                            }
                          }}
                          className={
                            isSelected
                              ? "rounded-lg border-[1.5px] border-[var(--primitives-indigo-600)] bg-[var(--primitives-indigo-100)] px-1.5 py-2.5 text-xs font-semibold text-[var(--primitives-indigo-600)] sm:px-3 sm:text-sm dark:bg-indigo-950/60 dark:text-indigo-300"
                              : "rounded-lg border border-[var(--border)] bg-[var(--card)] px-1.5 py-2.5 text-xs font-medium text-[var(--primitives-neutral-700)] transition-colors hover:bg-[var(--primitives-neutral-50)] sm:px-3 sm:text-sm dark:text-zinc-300 dark:hover:bg-zinc-800"
                          }
                        >
                          {EMPLOYMENT_TYPE_LABELS[type]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="join-date"
                      className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                    >
                      <span>Tanggal mulai</span>
                      <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                        wajib
                      </span>
                    </label>
                    <div className="relative">
                      <CalendarIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                      <input
                        id="join-date"
                        type="date"
                        value={joinDate}
                        onChange={(event) => {
                          setJoinDate(event.target.value);
                          if (errors.joinDate) {
                            setErrors((prev) => ({
                              ...prev,
                              joinDate: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(errors.joinDate)}
                        className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                      />
                    </div>
                    {errors.joinDate ? (
                      <p
                        role="alert"
                        className="text-xs text-[var(--primitives-red-700)]"
                      >
                        {errors.joinDate}
                      </p>
                    ) : null}
                  </div>

                  {requiresEndDate ? (
                    <div className="space-y-1.5">
                      <label
                        htmlFor="end-date"
                        className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                      >
                        <span>Tanggal berakhir kontrak</span>
                        <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                          wajib
                        </span>
                      </label>
                      <div className="relative">
                        <CalendarIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                        <input
                          id="end-date"
                          type="date"
                          value={endDate}
                          onChange={(event) => {
                            setEndDate(event.target.value);
                            if (errors.endDate) {
                              setErrors((prev) => ({
                                ...prev,
                                endDate: undefined,
                              }));
                            }
                          }}
                          aria-invalid={Boolean(errors.endDate)}
                          className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                        />
                      </div>
                      {errors.endDate ? (
                        <p
                          role="alert"
                          className="text-xs text-[var(--primitives-red-700)]"
                        >
                          {errors.endDate}
                        </p>
                      ) : (
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Muncul untuk Kontrak, Freelance, dan Magang.
                        </p>
                      )}
                    </div>
                  ) : null}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="division"
                      className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                    >
                      <span>Divisi</span>
                      <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                        wajib
                      </span>
                    </label>
                    <div className="relative">
                      <select
                        id="division"
                        value={divisionId}
                        onChange={(event) => {
                          setDivisionId(event.target.value);
                          if (errors.divisionId) {
                            setErrors((prev) => ({
                              ...prev,
                              divisionId: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(errors.divisionId)}
                        className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-3.5 text-sm text-[var(--foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                      >
                        <option value="">Pilih divisi</option>
                        {divisions.map((division) => (
                          <option key={division.id} value={division.id}>
                            {division.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
                    </div>
                    {errors.divisionId ? (
                      <p
                        role="alert"
                        className="text-xs text-[var(--primitives-red-700)]"
                      >
                        {errors.divisionId}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="position"
                      className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                    >
                      <span>Jabatan</span>
                      <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                        wajib
                      </span>
                    </label>
                    <div className="relative">
                      <select
                        id="position"
                        value={positionId}
                        onChange={(event) => {
                          setPositionId(event.target.value);
                          if (errors.positionId) {
                            setErrors((prev) => ({
                              ...prev,
                              positionId: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(errors.positionId)}
                        className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-3.5 text-sm text-[var(--foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                      >
                        <option value="">Pilih jabatan</option>
                        {positions.map((position) => (
                          <option key={position.id} value={position.id}>
                            {position.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
                    </div>
                    {errors.positionId ? (
                      <p
                        role="alert"
                        className="text-xs text-[var(--primitives-red-700)]"
                      >
                        {errors.positionId}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="manager"
                    className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                  >
                    <span>Atasan langsung</span>
                    <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                      wajib
                    </span>
                  </label>
                  <div className="relative">
                    <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
                    <select
                      id="manager"
                      value={managerId}
                      onChange={(event) => setManagerId(event.target.value)}
                      className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-10 text-sm text-[var(--foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                    >
                      <option value="">Tidak ada atasan</option>
                      {managerOptions.map((candidate) => (
                        <option key={candidate.id} value={candidate.id}>
                          {candidate.fullName}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
              <h2 className="mb-5 text-base font-bold text-[var(--foreground)]">
                Akses
              </h2>
              <div className="space-y-1.5">
                <label
                  htmlFor="role"
                  className="flex items-center gap-1.5 text-sm font-semibold text-[var(--foreground)]"
                >
                  <span>Peran</span>
                  <span className="text-xs font-medium text-[var(--primitives-red-700)]">
                    wajib
                  </span>
                </label>
                <div className="relative">
                  <select
                    id="role"
                    value={roleCode}
                    onChange={(event) =>
                      setRoleCode(event.target.value as RoleCode)
                    }
                    className="w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] py-2.5 pr-9 pl-3.5 text-sm text-[var(--foreground)] focus:border-[var(--primitives-indigo-600)] focus:outline-none"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role.code} value={role.code}>
                        {role.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--primitives-neutral-600)] dark:text-zinc-400" />
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Peran utama karyawan. Penambahan peran lain diatur Super Admin
                  di pengaturan peran.
                </p>
              </div>
            </section>
          </div>

          <aside className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 lg:sticky lg:top-20">
            <h2 className="text-[11px] font-bold tracking-wider text-[var(--foreground)] uppercase">
              Setelah Disimpan
            </h2>
            {isCreate ? (
              <>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--primitives-neutral-700)] dark:text-zinc-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primitives-green-700)]" />
                    <span>Akun karyawan dibuat dan dapat dipakai masuk.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primitives-green-700)]" />
                    <span>
                      Folder Google Drive dibuat. Tautannya tersimpan di profil.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primitives-green-700)]" />
                    <span>Perubahan tercatat di audit log.</span>
                  </li>
                </ul>
                <p className="mt-4 border-t border-[var(--border)] pt-3.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  Bila folder gagal dibuat, data tetap tersimpan dan sistem
                  mencoba lagi otomatis.
                </p>
              </>
            ) : (
              <>
                <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--primitives-neutral-700)] dark:text-zinc-300">
                  <li className="flex items-start gap-2.5">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primitives-green-700)]" />
                    <span>
                      Akun login karyawan tetap sama. Perubahan peran berlaku
                      setelah disimpan.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primitives-green-700)]" />
                    <span>Folder Google Drive tetap sama.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primitives-green-700)]" />
                    <span>Perubahan tercatat di audit log.</span>
                  </li>
                </ul>
                <p className="mt-4 border-t border-[var(--border)] pt-3.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  Riwayat perubahan dapat dilihat di tab Riwayat perubahan pada
                  profil karyawan.
                </p>
              </>
            )}
          </aside>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Link
            href={cancelHref}
            className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--primitives-neutral-100)] dark:hover:bg-zinc-800"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[var(--primitives-indigo-600)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--primitives-indigo-700)]"
          >
            <CheckIcon />
            <span>{isCreate ? "Simpan karyawan" : "Simpan perubahan"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
