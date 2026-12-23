import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "./login-form";

const signInEmail = vi.fn();
const replace = vi.fn();

vi.mock("@/lib/auth-client", () => ({
  authClient: {
    signIn: { email: (...args: unknown[]) => signInEmail(...args) },
  },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function submit(email = "budi@contoh.test", password = "rahasia123") {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("Password"), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole("button", { name: "Masuk" }));
}

describe("LoginForm", () => {
  it("signs in and goes to the home page", async () => {
    signInEmail.mockResolvedValue({ data: {}, error: null });
    render(<LoginForm />);
    submit();

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(signInEmail).toHaveBeenCalledWith({
      email: "budi@contoh.test",
      password: "rahasia123",
    });
  });

  it("shows a message for wrong credentials", async () => {
    signInEmail.mockResolvedValue({ data: null, error: { status: 401 } });
    render(<LoginForm />);
    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email atau password salah",
    );
    expect(replace).not.toHaveBeenCalled();
  });

  it("shows the warning for a deactivated account", async () => {
    signInEmail.mockResolvedValue({
      data: null,
      error: { status: 403, message: "Akun Anda sudah dinonaktifkan." },
    });
    render(<LoginForm />);
    submit();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Akun dinonaktifkan",
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Hubungi Admin HR bila ini keliru.",
    );
  });

  it("toggles password visibility", () => {
    render(<LoginForm />);
    const input = screen.getByLabelText("Password") as HTMLInputElement;
    expect(input.type).toBe("password");

    fireEvent.click(screen.getByRole("button", { name: "Tampilkan password" }));
    expect(input.type).toBe("text");

    fireEvent.click(
      screen.getByRole("button", { name: "Sembunyikan password" }),
    );
    expect(input.type).toBe("password");
  });
});
