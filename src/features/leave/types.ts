import {
  SAMPLE_LEAVE_REQUESTS,
  getSampleEmployeeByCode,
} from "@/lib/mock-data/veloct-sample";

export type LeaveRequestStatus =
  "pending" | "approved" | "rejected" | "cancelled";

export type LeaveStatusFilter = "all" | "pending" | "approved" | "rejected";

export interface LeaveRequestItem {
  id: string;
  employeeCode: string;
  startDate: string;
  endDate: string;
  reason: string;
  approverCode: string;
  status: LeaveRequestStatus;
  decisionNote: string | null;
}

export interface CreateLeaveRequestInput {
  startDate: string;
  endDate: string;
  reason: string;
}

export const SAMPLE_APPLICANT_CODE = "VCT-011";

const SHORT_MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatSingleDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  if (!date) return isoDate;
  const day = date.getUTCDate();
  const month = SHORT_MONTHS_ID[date.getUTCMonth()] ?? "";
  const year = date.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function formatLeaveDateRange(
  startDate: string,
  endDate: string,
): string {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) return startDate;
  if (startDate === endDate) {
    return formatSingleDate(startDate);
  }

  const startDay = start.getUTCDate();
  const startMonth = SHORT_MONTHS_ID[start.getUTCMonth()] ?? "";
  const startYear = start.getUTCFullYear();
  const endDay = end.getUTCDate();
  const endMonth = SHORT_MONTHS_ID[end.getUTCMonth()] ?? "";
  const endYear = end.getUTCFullYear();

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay} sampai ${endDay} ${endMonth} ${endYear}`;
  }
  if (startYear === endYear) {
    return `${startDay} ${startMonth} sampai ${endDay} ${endMonth} ${endYear}`;
  }
  return `${startDay} ${startMonth} ${startYear} sampai ${endDay} ${endMonth} ${endYear}`;
}

export function countWorkingDays(startDate: string, endDate: string): number {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end || end < start) return 0;

  let count = 0;
  const cursor = new Date(start.getTime());
  while (cursor <= end) {
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) {
      count += 1;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return count;
}

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

export function getLeaveEmployeeName(code: string): string {
  return getSampleEmployeeByCode(code)?.fullName ?? code;
}

export function getApplicantWithApprover() {
  const applicant = getSampleEmployeeByCode(SAMPLE_APPLICANT_CODE) ?? null;
  const approver = applicant?.managerCode
    ? (getSampleEmployeeByCode(applicant.managerCode) ?? null)
    : null;
  return { applicant, approver };
}

export function createInitialLeaveRequests(): LeaveRequestItem[] {
  return SAMPLE_LEAVE_REQUESTS.map((item) => ({
    id: item.id,
    employeeCode: item.employeeCode,
    startDate: item.date,
    endDate: item.date,
    reason: item.reason,
    approverCode: item.approverCode,
    status: item.status,
    decisionNote: item.decisionNote,
  }));
}
