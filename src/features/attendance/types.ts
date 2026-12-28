export type WorkLocation = "office" | "remote" | "client_site";

export type AttendanceStatus = "present" | "late" | "leave" | "absent";

export interface AttendanceRecord {
  id: string;
  employeeCode: string;
  workDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  workLocation: WorkLocation | null;
  projectCode: string | null;
  status: AttendanceStatus;
  lateMinutes: number;
  note: string | null;
}

export interface CheckInInput {
  workLocation: WorkLocation;
  projectCode: string | null;
  note: string | null;
}

export const WORK_LOCATION_OPTIONS: {
  value: WorkLocation;
  label: string;
  description: string;
}[] = [
  {
    value: "office",
    label: "Kantor",
    description: "Kantor VeloCT",
  },
  {
    value: "remote",
    label: "Remote",
    description: "Dari rumah atau tempat lain",
  },
  {
    value: "client_site",
    label: "Lokasi klien",
    description: "Di tempat klien",
  },
];

export const WORK_LOCATION_LABELS: Record<WorkLocation, string> = {
  office: "Kantor",
  remote: "Remote",
  client_site: "Lokasi klien",
};

export const ATTENDANCE_STATUS_LABELS: Record<AttendanceStatus, string> = {
  present: "Hadir",
  late: "Terlambat",
  leave: "Izin",
  absent: "Tidak hadir",
};

export function formatTimeDot(hhmm: string | null): string {
  if (!hhmm) {
    return "-";
  }
  return hhmm.replace(":", ".");
}

export function timeToMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }
  return hours * 60 + minutes;
}

export function formatDurationShort(
  checkInAt: string | null,
  checkOutAt: string | null,
): string | null {
  if (!checkInAt || !checkOutAt) {
    return null;
  }
  const diff = timeToMinutes(checkOutAt) - timeToMinutes(checkInAt);
  if (diff <= 0) {
    return null;
  }
  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;
  return `${hours}j ${String(minutes).padStart(2, "0")}m`;
}

export function formatDurationClock(
  checkInAt: string,
  currentAt: string,
): string {
  const diff = Math.max(0, timeToMinutes(currentAt) - timeToMinutes(checkInAt));
  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function formatWorkDateLong(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatWorkDateShort(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(date);
}
