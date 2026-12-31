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
  it("shows only the active applicant's requests without Drive or Calendar", () => {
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
      within(tablist).getByRole("tab", { name: /Semua\s*1/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Menunggu\s*0/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Disetujui\s*1/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Ditolak\s*0/ }),
    ).toBeInTheDocument();

    expect(screen.getByText(/Ujian akhir kampus/)).toBeInTheDocument();
    expect(screen.getByText(/Semangat ujiannya/)).toBeInTheDocument();

    expect(screen.queryByText(/Keperluan keluarga/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Keperluan pribadi/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Pemohon:/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Google Calendar/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Google Drive/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Batalkan" })).toBeNull();
  });

  it("starts with empty dates, validates input, submits, and cancels own request", () => {
    render(
      <LeaveStoreProvider>
        <LeaveForm />
        <LeaveList />
      </LeaveStoreProvider>,
    );

    expect(screen.queryByText(/Google Calendar/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Google Drive/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Lampiran/i)).not.toBeInTheDocument();

    const startInput = screen.getByLabelText(/Tanggal mulai/);
    const endInput = screen.getByLabelText(/Tanggal selesai/);
    expect(startInput).toHaveValue("");
    expect(endInput).toHaveValue("");

    fireEvent.click(screen.getByRole("button", { name: "Kirim pengajuan" }));
    expect(screen.getByText("Tanggal mulai wajib diisi.")).toBeInTheDocument();
    expect(
      screen.getByText("Tanggal selesai wajib diisi."),
    ).toBeInTheDocument();
    expect(screen.getByText("Alasan izin wajib diisi.")).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();

    fireEvent.change(startInput, { target: { value: "2027-01-12" } });
    fireEvent.change(endInput, { target: { value: "2027-01-11" } });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pengajuan" }));
    expect(
      screen.getByText("Tanggal selesai tidak boleh sebelum tanggal mulai."),
    ).toBeInTheDocument();
    expect(mockPush).not.toHaveBeenCalled();

    fireEvent.change(startInput, { target: { value: "2027-01-11" } });
    fireEvent.change(endInput, { target: { value: "2027-01-12" } });
    fireEvent.change(screen.getByLabelText(/Alasan/), {
      target: { value: "Menghadiri wisuda adik" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kirim pengajuan" }));

    expect(mockPush).toHaveBeenCalledWith("/leave");
    expect(
      screen.getByText(/2 hari kerja\. Menghadiri wisuda adik/),
    ).toBeInTheDocument();
    expect(screen.getByText("11 sampai 12 Jan 2027")).toBeInTheDocument();

    const tablist = screen.getByRole("tablist", {
      name: "Filter status pengajuan izin",
    });
    expect(
      within(tablist).getByRole("tab", { name: /Semua\s*2/ }),
    ).toBeInTheDocument();
    expect(
      within(tablist).getByRole("tab", { name: /Menunggu\s*1/ }),
    ).toBeInTheDocument();

    fireEvent.click(within(tablist).getByRole("tab", { name: /Menunggu/ }));
    fireEvent.click(screen.getByRole("button", { name: "Batalkan" }));
    expect(
      within(tablist).getByRole("tab", { name: /Menunggu\s*0/ }),
    ).toBeInTheDocument();

    fireEvent.click(within(tablist).getByRole("tab", { name: /Semua/ }));
    expect(screen.getByText("Dibatalkan")).toBeInTheDocument();
  });
});
