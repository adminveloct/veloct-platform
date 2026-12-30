import {
  SAMPLE_DIVISIONS,
  SAMPLE_EMPLOYEES,
  SAMPLE_POSITIONS,
} from "@/lib/mock-data/veloct-sample";
import type { DivisionOption, EmployeeRecord, PositionOption } from "./types";

function toDivisionId(code: string): string {
  return `div-${code.toLowerCase()}`;
}

function toPositionId(name: string): string {
  return `pos-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

function toEmployeeId(code: string): string {
  return code.replace(/^VCT-/, "emp-");
}

const SAMPLE_JOIN_DATES: Record<string, string> = {
  "VCT-001": "2020-01-06",
  "VCT-002": "2020-03-02",
  "VCT-003": "2020-06-01",
  "VCT-004": "2021-04-05",
  "VCT-005": "2021-08-02",
  "VCT-006": "2022-01-10",
  "VCT-007": "2025-02-03",
  "VCT-008": "2025-04-14",
  "VCT-009": "2022-09-05",
  "VCT-010": "2022-05-02",
  "VCT-011": "2026-09-01",
  "VCT-012": "2026-07-01",
  "VCT-013": "2024-06-03",
};

export const MOCK_DIVISIONS: DivisionOption[] = SAMPLE_DIVISIONS.map(
  (division) => ({
    id: toDivisionId(division.code),
    code: division.code,
    name: division.name,
  }),
);

export const MOCK_POSITIONS: PositionOption[] = Array.from(
  new Set([
    ...SAMPLE_POSITIONS,
    ...SAMPLE_EMPLOYEES.map((employee) => employee.position),
  ]),
).map((name) => ({
  id: toPositionId(name),
  name,
}));

export const MOCK_EMPLOYEES: EmployeeRecord[] = SAMPLE_EMPLOYEES.map(
  (employee) => ({
    id: toEmployeeId(employee.code),
    employeeCode: employee.code,
    fullName: employee.fullName,
    email: employee.email,
    phone: null,
    divisionId: toDivisionId(employee.divisionCode),
    positionId: toPositionId(employee.position),
    managerId: employee.managerCode ? toEmployeeId(employee.managerCode) : null,
    employmentType: employee.employmentType,
    joinDate: SAMPLE_JOIN_DATES[employee.code] ?? "2026-01-05",
    endDate: employee.endDate,
    status: employee.status,
    roleCode: employee.roles[0]?.code ?? "EMPLOYEE",
    lastUpdatedNote: "Terakhir diubah Lina Marlina, 28 Des 2026",
  }),
);
