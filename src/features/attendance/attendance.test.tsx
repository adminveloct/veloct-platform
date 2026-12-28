import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  SAMPLE_DIVISIONS,
  SAMPLE_EMPLOYEES,
  SAMPLE_LEAVE_REQUESTS,
  SAMPLE_POSITIONS,
  SAMPLE_PROJECTS,
  getActiveClientProjects,
} from "@/lib/mock-data/veloct-sample";
import { AttendancePanel } from "./attendance-panel";
import { AttendanceStoreProvider } from "./attendance-store";
import { MOCK_ATTENDANCE_RECORDS } from "./mock-data";

afterEach(() => {
  cleanup();
});

function renderAttendance(employeeCode?: string) {
  return render(
    <AttendanceStoreProvider initialEmployeeCode={employeeCode}>
      <AttendancePanel />
    </AttendanceStoreProvider>,
  );
}

describe("VeloCT official sample data rules", () => {
  it("contains 10 divisions, 12 projects, and 13 fictional employees using @contoh.test", () => {
    expect(SAMPLE_DIVISIONS).toHaveLength(10);
    expect(SAMPLE_POSITIONS).toHaveLength(14);
    expect(SAMPLE_PROJECTS).toHaveLength(12);
    expect(SAMPLE_EMPLOYEES).toHaveLength(13);
    expect(SAMPLE_LEAVE_REQUESTS).toHaveLength(4);

    for (const employee of SAMPLE_EMPLOYEES) {
      expect(employee.email.endsWith("@contoh.test")).toBe(true);
    }

    for (const project of SAMPLE_PROJECTS) {
      if (project.year <= 2025) {
        expect(project.status).toBe("completed");
      } else {
        expect(project.status).toBe("active");
      }
    }

    const activeClientProjects = getActiveClientProjects();
    expect(activeClientProjects.map((p) => p.code)).toEqual([
      "PRJ-01",
      "PRJ-02",
      "PRJ-03",
      "PRJ-04",
      "PRJ-05",
      "PRJ-06",
    ]);
  });

  it("includes required attendance scenarios for 4-8 Jan 2027 without 1 Jan or inactive employee", () => {
    expect(
      MOCK_ATTENDANCE_RECORDS.some((r) => r.workDate === "2027-01-01"),
    ).toBe(false);
    expect(
      MOCK_ATTENDANCE_RECORDS.some((r) => r.employeeCode === "VCT-012"),
    ).toBe(false);

    // VCT-008 PRJ-06 5-6 Jan, remote 8 Jan
    expect(
      MOCK_ATTENDANCE_RECORDS.find(
        (r) =>
          r.employeeCode === "VCT-008" &&
          r.workDate === "2027-01-05" &&
          r.workLocation === "client_site" &&
          r.projectCode === "PRJ-06",
      ),
    ).toBeDefined();
    expect(
      MOCK_ATTENDANCE_RECORDS.find(
        (r) =>
          r.employeeCode === "VCT-008" &&
          r.workDate === "2027-01-06" &&
          r.workLocation === "client_site" &&
          r.projectCode === "PRJ-06",
      ),
    ).toBeDefined();
    expect(
      MOCK_ATTENDANCE_RECORDS.find(
        (r) =>
          r.employeeCode === "VCT-008" &&
          r.workDate === "2027-01-08" &&
          r.workLocation === "remote",
      ),
    ).toBeDefined();

    // VCT-013 PRJ-04 7 Jan & VCT-009 PRJ-03 8 Jan
    expect(
      MOCK_ATTENDANCE_RECORDS.find(
        (r) =>
          r.employeeCode === "VCT-013" &&
          r.workDate === "2027-01-07" &&
          r.projectCode === "PRJ-04",
      ),
    ).toBeDefined();
    expect(
      MOCK_ATTENDANCE_RECORDS.find(
        (r) =>
          r.employeeCode === "VCT-009" &&
          r.workDate === "2027-01-08" &&
          r.projectCode === "PRJ-03",
      ),
    ).toBeDefined();

    // VCT-011 forgot check-out on Tuesday 5 Jan & approved leave on Wednesday 6 Jan
    const vct011Tue = MOCK_ATTENDANCE_RECORDS.find(
      (r) => r.employeeCode === "VCT-011" && r.workDate === "2027-01-05",
    );
    expect(vct011Tue?.checkInAt).toBeTruthy();
    expect(vct011Tue?.checkOutAt).toBeNull();

    // Wednesday 6 Jan Review Mingguan: all Leads checked in
    for (const leadCode of [
      "VCT-003",
      "VCT-004",
      "VCT-005",
      "VCT-006",
      "VCT-013",
    ]) {
      expect(
        MOCK_ATTENDANCE_RECORDS.find(
          (r) => r.employeeCode === leadCode && r.workDate === "2027-01-06",
        )?.checkInAt,
      ).toBeTruthy();
    }
  });
});

describe("AttendancePanel", () => {
  it("completes check-in (office) and check-out flow in 2 clicks max", () => {
    renderAttendance("VCT-008");

    expect(
      screen.getByRole("heading", { name: "Presensi" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Belum check-in")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Kantor/i })).toHaveAttribute(
      "aria-checked",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
    expect(screen.getByText("Sedang bekerja")).toBeInTheDocument();
    expect(screen.getByText("03:31")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Check-in" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Check-out" }));
    expect(screen.getByText("Selesai")).toBeInTheDocument();
    expect(screen.getByText("8j 58m")).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: "Check-in dan Check-out sudah tercatat",
      }),
    ).toBeDisabled();
    expect(
      screen.queryByText(/Ajukan koreksi presensi/i),
    ).not.toBeInTheDocument();
  });

  it("supports remote check-in and pre-selects assigned client project", () => {
    renderAttendance("VCT-008");

    fireEvent.click(screen.getByRole("radio", { name: /Lokasi klien/i }));
    const projectSelect = screen.getByLabelText(/Proyek klien/i);
    expect(projectSelect).toHaveValue("PRJ-06");

    fireEvent.click(screen.getByRole("radio", { name: /Remote/i }));
    expect(screen.queryByLabelText(/Proyek klien/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));
    const heroCard = screen.getByRole("region", { name: "Presensi hari ini" });
    expect(within(heroCard).getByText("Sedang bekerja")).toBeInTheDocument();
    expect(within(heroCard).getByText("Remote")).toBeInTheDocument();
  });

  it("validates client project selection when employee has no default client project", () => {
    renderAttendance("VCT-011");

    expect(screen.getAllByText("Belum pulang").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("radio", { name: /Lokasi klien/i }));
    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));

    expect(
      screen.getByText("Pilih proyek klien terlebih dahulu."),
    ).toBeInTheDocument();
    expect(screen.getByText("Belum check-in")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Proyek klien/i), {
      target: { value: "PRJ-04" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Check-in" }));

    expect(screen.getByText("Sedang bekerja")).toBeInTheDocument();
    expect(screen.getByText("PRJ-04")).toBeInTheDocument();
  });

  it("renders recent records and defers full attendance history link", () => {
    renderAttendance("VCT-008");

    expect(
      screen.getByRole("heading", { name: "Riwayat terakhir" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/PRJ-06/i).length).toBeGreaterThan(0);
    expect(
      screen.getByRole("button", { name: /Semua riwayat/i }),
    ).toBeDisabled();

    // Hari masa depan (Jum 8 Jan) belum dijalani sehingga tidak tampil sebagai Hadir.
    const weekCard = screen.getByRole("region", { name: "Minggu ini" });
    const fridayCell = within(weekCard).getByText("Jum").parentElement;
    expect(fridayCell).not.toBeNull();
    expect(within(fridayCell!).queryByText("Hadir")).not.toBeInTheDocument();
  });
});
