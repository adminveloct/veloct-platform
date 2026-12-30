import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DivisionStoreProvider } from "./division-store";
import { DivisionStructure } from "./division-structure";

afterEach(() => {
  cleanup();
});

function renderDivisions() {
  return render(
    <DivisionStoreProvider>
      <DivisionStructure />
    </DivisionStoreProvider>,
  );
}

describe("DivisionStructure", () => {
  it("renders the official sample division tree, tabs, and selected division detail", () => {
    renderDivisions();

    expect(
      screen.getByRole("heading", { name: "Data Karyawan" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Data contoh")).toBeInTheDocument();
    expect(
      screen.getByText("4 level. Jumlah level tidak dikunci."),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Kepala divisi/i)).not.toBeInTheDocument();

    const tabs = screen.getByRole("navigation", {
      name: "Bagian Data Karyawan",
    });
    expect(
      within(tabs).getByRole("link", { name: "Karyawan" }),
    ).toHaveAttribute("href", "/employees");
    expect(within(tabs).getByRole("link", { name: "Divisi" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    const detailPanel = screen.getByRole("region", {
      name: "Detail divisi terpilih",
    });
    expect(
      within(detailPanel).getByRole("heading", { name: "Cloud AWS" }),
    ).toBeInTheDocument();
    expect(
      within(detailPanel).getByText("Bagian dari Teknologi"),
    ).toBeInTheDocument();
    expect(within(detailPanel).getByText("Atasan / Lead")).toBeInTheDocument();
    expect(
      within(detailPanel).getAllByText("Yoga Pratama").length,
    ).toBeGreaterThan(0);
    expect(
      within(detailPanel).getByRole("link", { name: "Putri Anggraini" }),
    ).toHaveAttribute("href", "/employees/emp-008");
  });

  it("switches selected division and disables form actions pending UI/UX design", () => {
    renderDivisions();

    expect(
      screen.getByRole("button", { name: "Tambah divisi" }),
    ).toBeDisabled();

    const treePanel = screen.getByRole("region", {
      name: "Daftar struktur divisi",
    });
    fireEvent.click(within(treePanel).getByText("Tim Magang Cloud AWS"));

    const detailPanel = screen.getByRole("region", {
      name: "Detail divisi terpilih",
    });
    expect(
      within(detailPanel).getByRole("heading", {
        name: "Tim Magang Cloud AWS",
      }),
    ).toBeInTheDocument();
    expect(
      within(detailPanel).getAllByText("Yoga Pratama").length,
    ).toBeGreaterThan(0);
    expect(
      within(detailPanel).getByRole("button", { name: "Ubah" }),
    ).toBeDisabled();
    expect(
      within(detailPanel).getByRole("button", { name: "Tambah" }),
    ).toBeDisabled();
  });
});
