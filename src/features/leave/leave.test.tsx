import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LeaveForm } from "./leave-form";
import { LeaveList } from "./leave-list";
import { LeaveStoreProvider } from "./leave-store";

const mockPush = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

afterEach(() => {
  cleanup();
  mockPush.mockReset();
});

describe("Leave feature", () => {
  it("renders official sample requests without Google Drive or Calendar claims", () => {
    render(
      <LeaveStoreProvider>
        <LeaveList />
      </LeaveStoreProvider>,
    );

    expect(screen.getByRole("heading", { name: "Izin" })).toBeInTheDocument();
    expect(screen.getByText("Data contoh")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ajukan izin" })).toHaveAttribute(
      "href",
      "/leave/new",
    );

    const tablist = screen.getByRole("tablist", {
      name: "Filter status pengajuan izin",
    });
    expect(
      within(tablist).getByRole("tab", { name: /Semua\s*4/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Menunggu\s*2/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Disetujui\s*1/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Ditolak\s*1/ }),
    ).toBeInTheDocument();

    expect(screen.getByText(/Ujian akhir kampus/)).toBeInTheDocument();
    expect(screen.getByText(/Semangat ujiannya/)).toBeInTheDocument();
    expect(
      screen.getByText("Google Calendar (belum terintegrasi)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Sudah masuk Google Calendar/i),
    ).not.toBeInTheDocument();
  });

  it("filters by status and cancels a pending request", () => {
    render(
      <LeaveStoreProvider>
        <LeaveList />
      </LeaveStoreProvider>,
    );

    const tablist = screen.getByRole("tablist", {
      name: "Filter status pengajuan izin",
    });

    fireEvent.click(within(tablist).getByRole("tab", { name: /Disetujui/ }));
    expect(screen.getByText(/Ujian akhir kampus/)).toBeInTheDocument();
    expect(screen.queryByText(/Keperluan keluarga/)).not.toBeInTheDocument();

    fireEvent.click(within(tablist).getByRole("tab", { name: /Menunggu/ }));
    const cancelButtons = screen.getAllByRole("button", { name: "Batalkan" });
    expect(cancelButtons).toHaveLength(2);

    fireEvent.click(cancelButtons[0]);
    expect(
      within(tablist).getByRole("tab", { name: /Menunggu\s*1/ }),
    ).toBeInTheDocument();

    fireEvent.click(within(tablist).getByRole("tab", { name: /Semua/ }));
    expect(screen.getByText("Dibatalkan")).toBeInTheDocument();
  });

  it("validates required fields and submits a new leave request", () => {
    render(
      <LeaveStoreProvider>
        <LeaveForm />
        <LeaveList />
      </LeaveStoreProvider>,
    );

    expect(
      screen.getByText(
        "Google Drive belum terintegrasi. Fitur unggah belum aktif.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Hanya bila disetujui. Belum terintegrasi."),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Tanggal mulai/), {
      target: { value: "2027-01-12" },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal selesai/), {
      target: { value: "2027-01-11" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pengajuan" }));

    expect(
      screen.getByText("Tanggal selesai tidak boleh sebelum tanggal mulai."),
    ).toBeInTheDocument();
    expect(screen.getByText("Alasan izin wajib diisi.")).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Tanggal mulai/), {
      target: { value: "2027-01-11" },
    });
    fireEvent.change(screen.getByLabelText(/Tanggal selesai/), {
      target: { value: "2027-01-12" },
    });
    fireEvent.change(screen.getByLabelText(/Alasan/), {
      target: { value: "Menghadiri wisuda adik" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pengajuan" }));

    expect(mockPush).toHaveBeenCalledWith("/leave");
    expect(
      screen.getByText(/2 hari kerja\. Menghadiri wisuda adik/),
    ).toBeInTheDocument();
    expect(screen.getByText("11 sampai 12 Jan 2027")).toBeInTheDocument();
  });
});
