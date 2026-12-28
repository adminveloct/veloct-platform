import type { EmploymentType, RoleCode } from "@/features/employees/types";

export interface SampleDivision {
  code: string;
  name: string;
  parentCode: string | null;
}

export interface SampleProject {
  code: string;
  name: string;
  sector: string;
  year: number;
  status: "active" | "completed";
  divisionCode: string;
  memberCodes: string[];
  isInternal: boolean;
}

export interface SampleRoleAssignment {
  code: RoleCode;
  divisionCodes?: string[];
}

export interface SampleLeaveRequest {
  id: string;
  employeeCode: string;
  date: string;
  reason: string;
  approverCode: string;
  status: "pending" | "approved" | "rejected";
  decisionNote: string | null;
}

export interface SampleEmployee {
  code: string;
  fullName: string;
  email: string;
  divisionCode: string;
  position: string;
  managerCode: string | null;
  employmentType: EmploymentType;
  endDate: string | null;
  status: "active" | "inactive";
  roles: SampleRoleAssignment[];
}

// Akun Super Admin tanpa data karyawan untuk menguji kasus login tanpa profil karyawan.
export const SAMPLE_SUPER_ADMIN_EMAIL = "admin@contoh.test";

// Divisi 3 level sesuai F-I-08 (disetujui Daffari 28 Des).
export const SAMPLE_DIVISIONS: SampleDivision[] = [
  { code: "DIR", name: "Direksi", parentCode: null },
  { code: "TEK", name: "Teknologi", parentCode: "DIR" },
  { code: "TEK-AI", name: "AI", parentCode: "TEK" },
  { code: "TEK-BD", name: "Big Data", parentCode: "TEK" },
  { code: "TEK-CLD", name: "Cloud AWS", parentCode: "TEK" },
  { code: "TEK-SWE", name: "Software (Tech Squad)", parentCode: "TEK" },
  {
    code: "TEK-SWE-MAG",
    name: "Tim Magang Website dan Platform",
    parentCode: "TEK-SWE",
  },
  { code: "TEK-CLD-MAG", name: "Tim Magang Cloud AWS", parentCode: "TEK-CLD" },
  { code: "BIS", name: "Bisnis dan Akun Klien", parentCode: "DIR" },
  { code: "OPS", name: "Operasional, HR, dan Keuangan", parentCode: "DIR" },
];

// Daftar jabatan resmi (bagian 2 dokumen Data contoh Platform Internal VeloCT).
export const SAMPLE_POSITIONS: string[] = [
  "Direktur Utama",
  "Direktur Teknik",
  "Manajer Umum",
  "Konsultan Data dan AI",
  "Konsultan IT",
  "Cloud Engineer",
  "Penulis Teknis",
  "Lead AI",
  "Lead Big Data",
  "Lead Cloud",
  "Lead Software",
  "Account Manager",
  "Staf HR",
  "Peserta Magang",
];

// Proyek 2023-2025 selesai, 2026 berjalan. Tanpa proyek prospek/ditunda dan tanpa nama kota.
export const SAMPLE_PROJECTS: SampleProject[] = [
  {
    code: "PRJ-01",
    name: "Konsultasi aplikasi Helpdesk AI",
    sector: "Instansi pemerintah pusat",
    year: 2026,
    status: "active",
    divisionCode: "TEK-AI",
    memberCodes: ["VCT-004", "VCT-007", "VCT-009"],
    isInternal: false,
  },
  {
    code: "PRJ-02",
    name: "Pelatihan AI untuk talenta digital",
    sector: "Perguruan tinggi",
    year: 2026,
    status: "active",
    divisionCode: "TEK-AI",
    memberCodes: ["VCT-004", "VCT-007"],
    isInternal: false,
  },
  {
    code: "PRJ-03",
    name: "Dashboard dan database energi-ekonomi",
    sector: "Lembaga riset BUMN energi",
    year: 2026,
    status: "active",
    divisionCode: "TEK-BD",
    memberCodes: ["VCT-013", "VCT-009"],
    isInternal: false,
  },
  {
    code: "PRJ-04",
    name: "Rekap data personel otomatis",
    sector: "Instansi penegak hukum",
    year: 2026,
    status: "active",
    divisionCode: "TEK-BD",
    memberCodes: ["VCT-013", "VCT-006"],
    isInternal: false,
  },
  {
    code: "PRJ-05",
    name: "Konsultasi pengelolaan data",
    sector: "Instansi pemerintah pusat",
    year: 2026,
    status: "active",
    divisionCode: "TEK-BD",
    memberCodes: ["VCT-013"],
    isInternal: false,
  },
  {
    code: "PRJ-06",
    name: "Pengelolaan dan monitoring cloud AWS",
    sector: "Instansi pemerintah pusat",
    year: 2026,
    status: "active",
    divisionCode: "TEK-CLD",
    memberCodes: ["VCT-005", "VCT-008", "VCT-012"],
    isInternal: false,
  },
  {
    code: "PRJ-07",
    name: "Konsultasi layanan email",
    sector: "Instansi pemerintah pusat",
    year: 2025,
    status: "completed",
    divisionCode: "TEK-CLD",
    memberCodes: ["VCT-005"],
    isInternal: false,
  },
  {
    code: "PRJ-08",
    name: "Prediksi keuangan dan risiko kerja",
    sector: "Perusahaan telekomunikasi",
    year: 2024,
    status: "completed",
    divisionCode: "TEK-AI",
    memberCodes: ["VCT-004"],
    isInternal: false,
  },
  {
    code: "PRJ-09",
    name: "Sistem audit kecepatan",
    sector: "Instansi penegak hukum",
    year: 2023,
    status: "completed",
    divisionCode: "TEK-SWE",
    memberCodes: ["VCT-006"],
    isInternal: false,
  },
  {
    code: "PRJ-10",
    name: "Pemeliharaan IT",
    sector: "Instansi penegak hukum",
    year: 2023,
    status: "completed",
    divisionCode: "TEK-CLD",
    memberCodes: ["VCT-005"],
    isInternal: false,
  },
  {
    code: "PRJ-11",
    name: "Website dan Platform Internal VeloCT",
    sector: "VeloCT",
    year: 2026,
    status: "active",
    divisionCode: "TEK-SWE-MAG",
    memberCodes: ["VCT-006", "VCT-011"],
    isInternal: true,
  },
  {
    code: "PRJ-12",
    name: "Program magang Cloud AWS",
    sector: "VeloCT",
    year: 2026,
    status: "active",
    divisionCode: "TEK-CLD-MAG",
    memberCodes: ["VCT-005", "VCT-012"],
    isInternal: true,
  },
];

// Seluruh 13 karyawan fiktif. Semua email menggunakan @contoh.test.
export const SAMPLE_EMPLOYEES: SampleEmployee[] = [
  {
    code: "VCT-001",
    fullName: "Hendra Wibisono",
    email: "hendra.wibisono@contoh.test",
    divisionCode: "DIR",
    position: "Direktur Utama",
    managerCode: null,
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "MANAGEMENT" }],
  },
  {
    code: "VCT-002",
    fullName: "Arif Ramadhan",
    email: "arif.ramadhan@contoh.test",
    divisionCode: "TEK",
    position: "Direktur Teknik",
    managerCode: "VCT-001",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "MANAGEMENT" }],
  },
  {
    code: "VCT-003",
    fullName: "Sari Kusuma",
    email: "sari.kusuma@contoh.test",
    divisionCode: "DIR",
    position: "Manajer Umum",
    managerCode: "VCT-001",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "MANAGEMENT" }, { code: "LEAD", divisionCodes: ["DIR"] }],
  },
  {
    code: "VCT-004",
    fullName: "Dewi Lestari",
    email: "dewi.lestari@contoh.test",
    divisionCode: "TEK-AI",
    position: "Lead AI",
    managerCode: "VCT-002",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "LEAD", divisionCodes: ["TEK-AI"] }],
  },
  {
    code: "VCT-005",
    fullName: "Yoga Pratama",
    email: "yoga.pratama@contoh.test",
    divisionCode: "TEK-CLD",
    position: "Lead Cloud",
    managerCode: "VCT-002",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "LEAD", divisionCodes: ["TEK-CLD", "TEK-CLD-MAG"] }],
  },
  {
    code: "VCT-006",
    fullName: "Nina Maharani",
    email: "nina.maharani@contoh.test",
    divisionCode: "TEK-SWE",
    position: "Lead Software",
    managerCode: "VCT-002",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "LEAD", divisionCodes: ["TEK-SWE", "TEK-SWE-MAG"] }],
  },
  {
    code: "VCT-007",
    fullName: "Rizal Hakim",
    email: "rizal.hakim@contoh.test",
    divisionCode: "TEK-AI",
    position: "Konsultan Data dan AI",
    managerCode: "VCT-004",
    employmentType: "contract",
    endDate: null,
    status: "active",
    roles: [{ code: "EMPLOYEE" }],
  },
  {
    code: "VCT-008",
    fullName: "Putri Anggraini",
    email: "putri.anggraini@contoh.test",
    divisionCode: "TEK-CLD",
    position: "Cloud Engineer",
    managerCode: "VCT-005",
    employmentType: "contract",
    endDate: null,
    status: "active",
    roles: [{ code: "EMPLOYEE" }],
  },
  {
    code: "VCT-009",
    fullName: "Bayu Saputra",
    email: "bayu.saputra@contoh.test",
    divisionCode: "BIS",
    position: "Account Manager",
    managerCode: "VCT-003",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "ACCOUNT_MANAGER" }],
  },
  {
    code: "VCT-010",
    fullName: "Lina Marlina",
    email: "lina.marlina@contoh.test",
    divisionCode: "OPS",
    position: "Staf HR",
    managerCode: "VCT-003",
    employmentType: "permanent",
    endDate: null,
    status: "active",
    roles: [{ code: "HR_ADMIN" }],
  },
  {
    code: "VCT-011",
    fullName: "Tegar Firmansyah",
    email: "tegar.firmansyah@contoh.test",
    divisionCode: "TEK-SWE-MAG",
    position: "Peserta Magang (Backend)",
    managerCode: "VCT-006",
    employmentType: "intern",
    endDate: "2027-01-19",
    status: "active",
    roles: [{ code: "EMPLOYEE" }],
  },
  {
    code: "VCT-012",
    fullName: "Ayu Paramitha",
    email: "ayu.paramitha@contoh.test",
    divisionCode: "TEK-CLD-MAG",
    position: "Peserta Magang (Cloud)",
    managerCode: "VCT-005",
    employmentType: "intern",
    endDate: null,
    status: "inactive",
    roles: [{ code: "EMPLOYEE" }],
  },
  {
    code: "VCT-013",
    fullName: "Fikri Hidayat",
    email: "fikri.hidayat@contoh.test",
    divisionCode: "TEK-BD",
    position: "Lead Big Data",
    managerCode: "VCT-002",
    employmentType: "contract",
    endDate: null,
    status: "active",
    roles: [{ code: "LEAD", divisionCodes: ["TEK-BD"] }],
  },
];

// Izin contoh (F-I-15, satu jenis Izin tanpa saldo — bagian 6 dokumen).
export const SAMPLE_LEAVE_REQUESTS: SampleLeaveRequest[] = [
  {
    id: "lv-vct011-0106",
    employeeCode: "VCT-011",
    date: "2027-01-06",
    reason: "Ujian akhir kampus",
    approverCode: "VCT-006",
    status: "approved",
    decisionNote: "Semangat ujiannya",
  },
  {
    id: "lv-vct007-0108",
    employeeCode: "VCT-007",
    date: "2027-01-08",
    reason: "Keperluan keluarga",
    approverCode: "VCT-004",
    status: "pending",
    decisionNote: null,
  },
  {
    id: "lv-vct008-0104",
    employeeCode: "VCT-008",
    date: "2027-01-04",
    reason: "Keperluan pribadi",
    approverCode: "VCT-005",
    status: "rejected",
    decisionNote:
      "Bentrok dengan jadwal di lokasi klien, mohon ajukan tanggal lain",
  },
  {
    id: "lv-vct006-0108",
    employeeCode: "VCT-006",
    date: "2027-01-08",
    reason: "Keperluan pribadi",
    approverCode: "VCT-002",
    status: "pending",
    decisionNote: null,
  },
];

export function getActiveClientProjects(): SampleProject[] {
  return SAMPLE_PROJECTS.filter(
    (project) => project.status === "active" && !project.isInternal,
  );
}

export function getProjectByCode(code: string): SampleProject | undefined {
  return SAMPLE_PROJECTS.find((project) => project.code === code);
}

export function getSampleEmployeeByCode(
  code: string,
): SampleEmployee | undefined {
  return SAMPLE_EMPLOYEES.find((employee) => employee.code === code);
}

export function getSampleDivisionName(code: string): string {
  return (
    SAMPLE_DIVISIONS.find((division) => division.code === code)?.name ?? code
  );
}
