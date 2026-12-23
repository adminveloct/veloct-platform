export type EmploymentType = "permanent" | "contract" | "freelance" | "intern";

export type EmployeeStatus = "active" | "inactive";

export type RoleCode =
  | "SUPER_ADMIN"
  | "HR_ADMIN"
  | "MANAGEMENT"
  | "LEAD"
  | "EMPLOYEE"
  | "ACCOUNT_MANAGER";

export interface RoleOption {
  code: RoleCode;
  label: string;
}

export interface DivisionOption {
  id: string;
  code: string;
  name: string;
}

export interface PositionOption {
  id: string;
  name: string;
}

export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  divisionId: string | null;
  positionId: string | null;
  managerId: string | null;
  employmentType: EmploymentType;
  joinDate: string;
  endDate: string | null;
  status: EmployeeStatus;
  roleCode: RoleCode;
  lastUpdatedNote: string;
}

export interface EmployeeUpdateInput {
  fullName: string;
  email: string;
  phone: string | null;
  divisionId: string | null;
  positionId: string | null;
  managerId: string | null;
  employmentType: EmploymentType;
  joinDate: string;
  endDate: string | null;
  status: EmployeeStatus;
  roleCode: RoleCode;
}

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  permanent: "Tetap",
  contract: "Kontrak",
  intern: "Magang",
  freelance: "Freelance",
};

export const EMPLOYEE_STATUS_LABELS: Record<EmployeeStatus, string> = {
  active: "Aktif",
  inactive: "Nonaktif",
};

export const EMPLOYMENT_TYPE_OPTIONS: EmploymentType[] = [
  "permanent",
  "contract",
  "freelance",
  "intern",
];

export const ROLE_OPTIONS: RoleOption[] = [
  { code: "SUPER_ADMIN", label: "Super Admin" },
  { code: "HR_ADMIN", label: "Admin HR" },
  { code: "MANAGEMENT", label: "Manajemen" },
  { code: "LEAD", label: "Atasan / Lead" },
  { code: "EMPLOYEE", label: "Karyawan" },
  { code: "ACCOUNT_MANAGER", label: "Account Manager" },
];

export const ROLE_LABELS: Record<RoleCode, string> = {
  SUPER_ADMIN: "Super Admin",
  HR_ADMIN: "Admin HR",
  MANAGEMENT: "Manajemen",
  LEAD: "Atasan / Lead",
  EMPLOYEE: "Karyawan",
  ACCOUNT_MANAGER: "Account Manager",
};

export const EMPLOYEE_STATUS_OPTIONS: EmployeeStatus[] = ["active", "inactive"];

export function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return "?";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function formatDateId(isoDate: string | null): string {
  if (!isoDate) {
    return "-";
  }
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
