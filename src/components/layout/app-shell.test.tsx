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
      expect(screen.getByRole("link", { name: item.label })).toHaveAttribute(
        "href",
        item.href,
      );
    }
  });

  it("marks the active route with aria-current='page'", () => {
    mockUsePathname.mockReturnValue("/leave");

    render(
      <AppShell>
        <div>Halaman Izin</div>
      </AppShell>,
    );

    expect(screen.getByRole("link", { name: "Izin" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Beranda" })).not.toHaveAttribute(
      "aria-current",
    );
  });

  it("opens and closes the mobile navigation drawer", () => {
    mockUsePathname.mockReturnValue("/approvals");

    render(
      <AppShell>
        <div>Halaman Persetujuan</div>
      </AppShell>,
    );

    const menuButton = screen.getByRole("button", { name: "Menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByRole("complementary", { name: "Navigasi samping" }),
    ).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("complementary", { name: "Navigasi samping" }),
    ).not.toBeInTheDocument();
  });
});
