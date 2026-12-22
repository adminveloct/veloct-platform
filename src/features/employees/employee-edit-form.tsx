"use client";

import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";
import { EmployeeForm } from "./employee-form";
import { useEmployeeStore } from "./employee-store";

interface EmployeeEditFormProps {
  employeeId: string;
}

export function EmployeeEditForm({ employeeId }: EmployeeEditFormProps) {
  const { getEmployeeById } = useEmployeeStore();
  const employee = getEmployeeById(employeeId);

  if (!employee) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <h1 className="text-xl font-semibold text-[var(--foreground)]">
          Karyawan tidak ditemukan
        </h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Data karyawan yang ingin diubah tidak tersedia.
        </p>
        <Link
          href="/employees"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--primitives-neutral-700)] hover:bg-[var(--primitives-neutral-100)] dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ChevronLeftIcon />
          <span>Kembali ke Data Karyawan</span>
        </Link>
      </div>
    );
  }

  return <EmployeeForm key={employee.id} mode="edit" employee={employee} />;
}
