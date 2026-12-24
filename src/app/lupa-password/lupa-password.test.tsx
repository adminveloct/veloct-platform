import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AturPasswordForm } from "./atur/atur-password-form";
import { LupaPasswordForm } from "./lupa-form";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn(), replace: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("LupaPasswordForm", () => {
  it("goes to the confirmation page", () => {
    render(<LupaPasswordForm />);
    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "budi@contoh.test" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Kirim tautan" }));

    expect(push).toHaveBeenCalledWith("/lupa-password/terkirim");
  });
});

describe("AturPasswordForm", () => {
  function fillPasswords(password: string, confirm: string) {
    render(<AturPasswordForm />);
    fireEvent.change(screen.getByLabelText("Password baru"), {
      target: { value: password },
    });
    fireEvent.change(screen.getByLabelText("Ulangi password baru"), {
      target: { value: confirm },
    });
  }

  it("rejects passwords shorter than 8 characters", () => {
    fillPasswords("abc12", "abc12");
    fireEvent.click(screen.getByRole("button", { name: "Simpan password" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Password minimal 8 karakter",
    );
    expect(push).not.toHaveBeenCalled();
  });

  it("shows an error when the passwords do not match", () => {
    fillPasswords("rahasia123", "beda123");
    fireEvent.click(screen.getByRole("button", { name: "Simpan password" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Password tidak cocok");
    expect(push).not.toHaveBeenCalled();
  });

  it("shows an info banner instead of navigating when the passwords match", () => {
    fillPasswords("rahasia123", "rahasia123");
    fireEvent.click(screen.getByRole("button", { name: "Simpan password" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Atur ulang lewat email segera aktif",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "hubungi Admin HR untuk reset password",
    );
    expect(push).not.toHaveBeenCalled();
  });
});
