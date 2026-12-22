import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk | Platform Internal VeloCT",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-semibold tracking-tight">
            Masuk ke Platform Internal VeloCT
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Gunakan email dan password akun Anda.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
