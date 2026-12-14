import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the Beranda heading", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", { name: "Beranda" }),
    ).toBeInTheDocument();
  });
});
