import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmployeeDetail } from "./employee-detail";
import { EmployeeEditForm } from "./employee-edit-form";
import { EmployeeForm } from "./employee-form";
import { EmployeeList } from "./employee-list";
import { EmployeeStoreProvider } from "./employee-store";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

afterEach(() => {
  cleanup();
  mockPush.mockReset();
});

describe("EmployeeList", () => {
  it("renders employees matching the design order with pagination and summary", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeList />
      </EmployeeStoreProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Data Karyawan" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("12 karyawan aktif, 1 nonaktif."),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Hendra Wibisono").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Putri Anggraini").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Menampilkan 1 sampai 8 dari 13").length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText("1/2").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("button", { name: "Halaman berikutnya" }));
    expect(screen.getAllByText("2/2").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Fikri Hidayat").length).toBeGreaterThan(0);
  });

  it("filters by search, division, employment type, and status", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeList />
      </EmployeeStoreProvider>,
    );

    fireEvent.change(screen.getByLabelText("Filter status akun"), {
      target: { value: "inactive" },
    });
    expect(screen.getAllByText("Ayu Paramitha").length).toBeGreaterThan(0);
    expect(screen.queryByText("Hendra Wibisono")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter status akun"), {
      target: { value: "all" },
    });
    fireEvent.change(screen.getByPlaceholderText("Cari nama atau email"), {
      target: { value: "nina.maharani" },
    });
    expect(screen.getAllByText("Nina Maharani").length).toBeGreaterThan(0);
    expect(
      screen.getAllByText("Menampilkan 1 sampai 1 dari 1").length,
    ).toBeGreaterThan(0);

    fireEvent.change(screen.getByPlaceholderText("Cari nama atau email"), {
      target: { value: "tidak-ada-karyawan" },
    });
    expect(
      screen.getByText("Tidak ada karyawan yang cocok dengan filter saat ini."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reset filter" }));
    expect(screen.getAllByText("Hendra Wibisono").length).toBeGreaterThan(0);
  });
});

describe("EmployeeDetail", () => {
  it("renders profile cards, supports tab switching, and toggles status", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeDetail employeeId="emp-008" />
      </EmployeeStoreProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Putri Anggraini" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Data pribadi")).toBeInTheDocument();
    expect(screen.getByText("Folder Google Drive")).toBeInTheDocument();
    expect(screen.getByText("Cloud AWS")).toBeInTheDocument();
    expect(screen.getByText("Cloud Engineer")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Yoga Pratama" })).toHaveAttribute(
      "href",
      "/employees/emp-005",
    );
    expect(screen.getByRole("link", { name: "Ubah data" })).toHaveAttribute(
      "href",
      "/employees/emp-008/edit",
    );

    fireEvent.click(screen.getByRole("tab", { name: "Kepegawaian" }));
    expect(
      screen.getByText(
        "Detail kepegawaian lanjutan akan ditampilkan di sini. Masih dalam pengembangan.",
      ),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Nonaktifkan" }));
    const dialog = screen.getByRole("dialog", {
      name: "Nonaktifkan Putri Anggraini?",
    });
    expect(dialog).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Nonaktifkan" }),
    );
    expect(
      screen.queryByRole("dialog", { name: "Nonaktifkan Putri Anggraini?" }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Nonaktif")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Aktifkan" }),
    ).toBeInTheDocument();
  });

  it("renders a not-found state for unknown employee id", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeDetail employeeId="emp-unknown" />
      </EmployeeStoreProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Karyawan tidak ditemukan" }),
    ).toBeInTheDocument();
  });
});

describe("EmployeeEditForm", () => {
  it("validates required fields and conditional contract end date", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeEditForm employeeId="emp-008" />
      </EmployeeStoreProvider>,
    );

    fireEvent.change(screen.getByLabelText(/Nama lengkap/i), {
      target: { value: "   " },
    });
    fireEvent.change(screen.getByLabelText(/Email kerja/i), {
      target: { value: "bukan-email" },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal berakhir kontrak/i), {
      target: { value: "2020-01-01" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }));

    expect(screen.getByText("Nama lengkap wajib diisi.")).toBeInTheDocument();
    expect(screen.getByText("Format email tidak valid.")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Tanggal berakhir kontrak tidak boleh sebelum tanggal mulai.",
      ),
    ).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("saves updated employee data including employment type and role", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeEditForm employeeId="emp-009" />
        <div data-testid="detail-view">
          <EmployeeDetail employeeId="emp-009" />
        </div>
      </EmployeeStoreProvider>,
    );

    expect(
      screen.queryByLabelText(/Tanggal berakhir kontrak/i),
    ).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Nama lengkap/i), {
      target: { value: "Bayu Saputra Santoso" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kontrak" }));
    fireEvent.change(screen.getByLabelText(/Tanggal berakhir kontrak/i), {
      target: { value: "2027-12-31" },
    });
    fireEvent.change(screen.getByLabelText(/Peran/i), {
      target: { value: "HR_ADMIN" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Simpan perubahan" }));

    expect(mockPush).toHaveBeenCalledWith("/employees/emp-009");
    const detailView = screen.getByTestId("detail-view");
    expect(
      within(detailView).getByRole("heading", { name: "Bayu Saputra Santoso" }),
    ).toBeInTheDocument();
    expect(within(detailView).getAllByText("Kontrak").length).toBeGreaterThan(
      0,
    );
    expect(within(detailView).getAllByText("Admin HR").length).toBeGreaterThan(
      0,
    );
  });
});

describe("EmployeeForm (create mode)", () => {
  it("creates a new employee and navigates to its detail page", () => {
    render(
      <EmployeeStoreProvider>
        <EmployeeForm mode="create" />
      </EmployeeStoreProvider>,
    );

    expect(
      screen.getByRole("heading", { name: "Tambah Karyawan" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Nama lengkap/i), {
      target: { value: "Bagus Ramadhan" },
    });
    fireEvent.change(screen.getByLabelText(/Email kerja/i), {
      target: { value: "bagus.ramadhan@contoh.test" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kontrak" }));
    fireEvent.change(screen.getByLabelText(/Tanggal mulai/i), {
      target: { value: "2027-01-04" },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal berakhir kontrak/i), {
      target: { value: "2027-07-03" },
    });
    fireEvent.change(screen.getByLabelText(/Divisi/i), {
      target: { value: "div-tek-swe" },
    });
    fireEvent.change(screen.getByLabelText(/Jabatan/i), {
      target: { value: "pos-lead-software" },
    });
    fireEvent.change(screen.getByLabelText(/Atasan langsung/i), {
      target: { value: "emp-002" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Simpan karyawan" }));

    expect(mockPush).toHaveBeenCalledWith("/employees/emp-014");
  });
});
