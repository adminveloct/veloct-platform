import {
  ATTENDANCE_STATUS_LABELS,
  WORK_LOCATION_LABELS,
  type AttendanceRecord,
  type WorkLocation,
} from "./types";

const STATUS_STYLES = {
  present: "bg-[var(--success-subtle)] text-[var(--success-subtle-foreground)]",
  late: "bg-[var(--warning-subtle)] text-[var(--warning-subtle-foreground)]",
  leave:
    "bg-[var(--secondary-subtle)] text-[var(--secondary-subtle-foreground)]",
  absent:
    "bg-[var(--destructive-subtle)] text-[var(--destructive-subtle-foreground)]",
  missing_checkout:
    "bg-[var(--warning-subtle)] text-[var(--warning-subtle-foreground)]",
} as const;

const LOCATION_STYLES: Record<WorkLocation, string> = {
  office: "bg-[var(--accent)] text-[var(--accent-foreground)]",
  remote:
    "bg-[var(--secondary-subtle)] text-[var(--secondary-subtle-foreground)]",
  client_site: "bg-[var(--info-subtle)] text-[var(--info-subtle-foreground)]",
};

export function isMissingCheckout(
  record: AttendanceRecord,
  todayDate: string,
): boolean {
  return (
    record.workDate < todayDate &&
    Boolean(record.checkInAt) &&
    !record.checkOutAt &&
    record.status !== "leave"
  );
}

export function AttendanceStatusBadge({
  record,
  todayDate,
}: {
  record: AttendanceRecord;
  todayDate: string;
}) {
  if (isMissingCheckout(record, todayDate)) {
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES.missing_checkout}`}
      >
        Belum pulang
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[record.status]}`}
    >
      {ATTENDANCE_STATUS_LABELS[record.status]}
    </span>
  );
}

export function WorkLocationBadge({
  location,
  projectCode,
}: {
  location: WorkLocation;
  projectCode?: string | null;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${LOCATION_STYLES[location]}`}
    >
      <span>{WORK_LOCATION_LABELS[location]}</span>
      {location === "client_site" && projectCode ? (
        <span className="opacity-80">· {projectCode}</span>
      ) : null}
    </span>
  );
}
