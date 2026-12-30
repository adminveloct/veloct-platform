import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NAVIGATION_ITEMS } from "@/config/navigation";
import { AppShell } from "./app-shell";

const mockUsePathname = vi.fn<() => string>();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

afterEach(() => {
  cleanup();
  mockUsePathname.mockReset();
});

describe("AppShell", () => {
  it("renders all navigation links and children", () => {
    mockUsePathname.mockReturnValue("/");

    render(
      <AppShell>
        <h1>Konten Utama</h1>
      </AppShell>,
    );

    expect(
      screen.getByRole("heading", { name: "Konten Utama" }),
    ).toBeInTheDocument();

    for (const item of NAVIGATION_ITEMS) {
      expect(
        screen.getByRole("link", { name: new RegExp(`^${item.label}`) }),
      ).toHaveAttribute("href", item.href);
    }
  });

  it("marks the active route with aria-current='page'", () => {
    mockUsePathname.mockReturnValue("/employees");

    render(
      <AppShell>
        <div>Halaman Data Karyawan</div>
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Data Karyawan" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Beranda" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("keeps Data Karyawan active on /divisions without a separate sidebar link", () => {
    mockUsePathname.mockReturnValue("/divisions");

    render(
      <AppShell>
        <div>Halaman Divisi</div>
      </AppShell>,
    );

    expect(
      screen.queryByRole("link", { name: "Struktur Divisi" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Data Karyawan" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("opens, closes, and manages keyboard focus for the mobile navigation drawer", () => {
    mockUsePathname.mockReturnValue("/approvals");

    render(
      <AppShell>
        <div>Halaman Persetujuan</div>
      </AppShell>,
    );

    const menuButton = screen.getByRole("button", { name: "Menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).not.toHaveAttribute("aria-controls");

    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(menuButton).toHaveAttribute("aria-controls", "mobile-sidebar");
    expect(
      screen.getByRole("complementary", { name: "Navigasi samping" }),
    ).toBeInTheDocument();

    const closeButton = screen.getByRole("button", { name: "Tutup" });
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).not.toHaveAttribute("aria-controls");
    expect(
      screen.queryByRole("complementary", { name: "Navigasi samping" }),
    ).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();

    fireEvent.click(menuButton);
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));
    expect(menuButton).toHaveFocus();
  });
});
