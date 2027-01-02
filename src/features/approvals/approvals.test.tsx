import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { LeaveRequestItem } from "@/features/leave/types";
import { ApprovalsPanel } from "./approvals-panel";
import {
  ApprovalsStoreProvider,
  SAMPLE_APPROVER_CODE,
  useApprovalsStore,
} from "./approvals-store";

afterEach(() => {
  cleanup();
});

function renderApprovals(initialRequests?: LeaveRequestItem[]) {
  return render(
    <ApprovalsStoreProvider initialRequests={initialRequests}>
      <ApprovalsPanel />
    </ApprovalsStoreProvider>,
  );
}

describe("ApprovalsPanel", () => {
  it("shows only pending requests assigned to the active approver", () => {
    renderApprovals();

    expect(
      screen.getByRole("heading", { name: "Persetujuan Izin" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Data contoh")).toBeInTheDocument();
    expect(
      screen.getByText("1 pengajuan menunggu keputusan Anda."),
    ).toBeInTheDocument();

    const tablist = screen.getByRole("tablist", {
      name: "Bagian persetujuan izin",
    });
    expect(
      within(tablist).getByRole("tab", { name: /Menunggu\s*1/ }),
    ).toHaveAttribute("aria-selected", "true");
    expect(
      within(tablist).getByRole("tab", { name: "Riwayat" }),
    ).toBeDisabled();

    const rizalCard = screen.getByText("Rizal Hakim").closest("article");
    expect(rizalCard).not.toBeNull();
    expect(
      within(rizalCard!).getByRole("button", { name: "Setujui" }),
    ).toBeInTheDocument();
    expect(
      within(rizalCard!).getByRole("button", { name: "Tolak" }),
    ).toBeInTheDocument();

    // Pengajuan Nina Maharani memiliki penyetuju Arif Ramadhan (bukan Dewi Lestari).
    expect(screen.queryByText("Nina Maharani")).not.toBeInTheDocument();
    expect(screen.queryByText(/Google Calendar/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Google Drive/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/\.pdf/i)).not.toBeInTheDocument();
  });

  it("blocks deciding another approver's request and self-approval in the store and UI", () => {
    const ownRequest: LeaveRequestItem = {
      id: "lv-own-test",
      employeeCode: SAMPLE_APPROVER_CODE,
      startDate: "2027-01-11",
      endDate: "2027-01-11",
      reason: "Keperluan pribadi",
      approverCode: SAMPLE_APPROVER_CODE,
      status: "pending",
      decisionNote: null,
    };
    const otherApproverRequest: LeaveRequestItem = {
      id: "lv-other-approver",
      employeeCode: "VCT-006",
      startDate: "2027-01-12",
      endDate: "2027-01-12",
      reason: "Keperluan keluarga",
      approverCode: "VCT-002",
      status: "pending",
      decisionNote: null,
    };

    const results: boolean[] = [];

    function StoreGuardProbe() {
      const { decideRequest } = useApprovalsStore();
      return (
        <>
          <button
            type="button"
            onClick={() => {
              results.push(
                decideRequest("lv-other-approver", "approved", "Tes"),
              );
            }}
          >
            Coba setujui bawahan lain
          </button>
          <button
            type="button"
            onClick={() => {
              results.push(decideRequest("lv-own-test", "approved", "Tes"));
            }}
          >
            Coba setujui sendiri
          </button>
        </>
      );
    }

    render(
      <ApprovalsStoreProvider
        initialRequests={[ownRequest, otherApproverRequest]}
      >
        <ApprovalsPanel />
        <StoreGuardProbe />
      </ApprovalsStoreProvider>,
    );

    expect(screen.queryByText("Nina Maharani")).not.toBeInTheDocument();

    const ownCard = screen.getByText("Dewi Lestari").closest("article");
    expect(ownCard).not.toBeNull();
    expect(
      within(ownCard!).getByText(
        "Pengajuan sendiri tidak dapat disetujui atau ditolak di sini.",
      ),
    ).toBeInTheDocument();
    expect(
      within(ownCard!).queryByRole("button", { name: "Setujui" }),
    ).toBeNull();
    expect(
      within(ownCard!).queryByRole("button", { name: "Tolak" }),
    ).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "Coba setujui bawahan lain" }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Coba setujui sendiri" }),
    );
    expect(results).toEqual([false, false]);
  });

  it("opens the reject dialog, requires a note, and closes on Escape", () => {
    renderApprovals();

    const otherCard = screen.getByText("Rizal Hakim").closest("article");
    expect(otherCard).not.toBeNull();
    const rejectButton = within(otherCard!).getByRole("button", {
      name: "Tolak",
    });

    fireEvent.click(rejectButton);
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("heading", { name: "Tolak izin Rizal Hakim?" }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Beri alasan agar Rizal bisa menyesuaikan rencana.",
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Alasan penolakan wajib diisi. Rizal akan melihatnya.",
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Rizal bisa mengajukan izin baru setelah ditolak.",
      ),
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText(/Catatan/)).toHaveFocus();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(rejectButton).toHaveFocus();

    fireEvent.click(rejectButton);
    const reopenedDialog = screen.getByRole("dialog");
    fireEvent.click(
      within(reopenedDialog).getByRole("button", { name: "Tolak izin" }),
    );
    expect(
      within(reopenedDialog).getByText("Catatan penolakan wajib diisi."),
    ).toBeInTheDocument();

    fireEvent.change(within(reopenedDialog).getByLabelText(/Catatan/), {
      target: { value: "Bentrok dengan jadwal rapat klien" },
    });
    fireEvent.click(
      within(reopenedDialog).getByRole("button", { name: "Tolak izin" }),
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByText("Pengajuan Rizal Hakim ditolak."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Catatan: Bentrok dengan jadwal rapat klien"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Rizal Hakim")).not.toBeInTheDocument();
    expect(
      screen.getAllByText("Tidak ada pengajuan yang menunggu keputusan Anda.")
        .length,
    ).toBeGreaterThan(0);
  });

  it("opens the approve dialog without Google Calendar text and approves with optional note", () => {
    renderApprovals();

    const otherCard = screen.getByText("Rizal Hakim").closest("article");
    expect(otherCard).not.toBeNull();

    fireEvent.click(
      within(otherCard!).getByRole("button", { name: "Setujui" }),
    );
    const dialog = screen.getByRole("dialog");
    expect(
      within(dialog).getByRole("heading", {
        name: "Setujui izin Rizal Hakim?",
      }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "Rizal akan melihat catatan ini di halaman Izin.",
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).queryByText(/Google Calendar/i),
    ).not.toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText(/Catatan/), {
      target: { value: "Silakan koordinasi sebelum izin" },
    });
    fireEvent.click(
      within(dialog).getByRole("button", { name: "Setujui izin" }),
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByText("Pengajuan Rizal Hakim disetujui."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Catatan: Silakan koordinasi sebelum izin"),
    ).toBeInTheDocument();
  });
});
