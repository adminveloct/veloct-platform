import {
  EMPLOYEE_STATUS_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  type EmployeeStatus,
  type EmploymentType,
} from "./types";

const EMPLOYMENT_TYPE_STYLES: Record<EmploymentType, string> = {
  permanent:
    "bg-[var(--primitives-indigo-100)] text-[var(--primitives-indigo-600)] dark:bg-indigo-950/60 dark:text-indigo-300",
  contract:
    "bg-[var(--primitives-blue-100)] text-[var(--primitives-blue-700)] dark:bg-sky-950/60 dark:text-sky-300",
  intern:
    "bg-[var(--primitives-violet-100)] text-[var(--primitives-violet-600)] dark:bg-violet-950/60 dark:text-violet-300",
  freelance:
    "bg-[var(--primitives-neutral-200)] text-[var(--primitives-neutral-700)] dark:bg-zinc-800 dark:text-zinc-300",
};

const EMPLOYEE_STATUS_STYLES: Record<EmployeeStatus, string> = {
  active:
    "bg-[var(--primitives-green-100)] text-[var(--primitives-green-700)] dark:bg-emerald-950/60 dark:text-emerald-300",
  inactive:
    "bg-[var(--primitives-neutral-200)] text-[var(--primitives-neutral-700)] dark:bg-zinc-800 dark:text-zinc-400",
};

export function EmploymentTypeBadge({ type }: { type: EmploymentType }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${EMPLOYMENT_TYPE_STYLES[type]}`}
    >
      {EMPLOYMENT_TYPE_LABELS[type]}
    </span>
  );
}

export function EmployeeStatusBadge({ status }: { status: EmployeeStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${EMPLOYEE_STATUS_STYLES[status]}`}
    >
      {EMPLOYEE_STATUS_LABELS[status]}
    </span>
  );
}
