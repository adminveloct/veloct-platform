import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk | Platform Internal VeloCT",
};

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh bg-[var(--background)]">
      <div className="flex w-full flex-col px-6 py-10 lg:w-[56%] lg:px-16">
        <header className="flex justify-center">
          <Image
            src="/images/logo-veloct-black.png"
            alt="VeloCT"
            width={600}
            height={416}
            priority
            className="h-14 w-auto object-contain"
          />
        </header>

        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm space-y-6 py-10">
            <div className="space-y-2 text-center">
              <h1 className="text-3xl font-bold tracking-tight">Masuk</h1>
              <p className="text-sm text-[var(--muted-foreground)]">
                Gunakan email VeloCT dan password Anda.
              </p>
            </div>
            <LoginForm />
          </div>
        </div>

        <footer className="text-center text-xs text-[var(--muted-foreground)]">
          Butuh bantuan? Hubungi Admin HR. Akun dibuat oleh Admin HR, bukan
          lewat pendaftaran sendiri.
        </footer>
      </div>

      <aside className="relative hidden overflow-hidden lg:block lg:w-[44%]">
        <Image
          src="/images/panel-merek.jpeg"
          alt="Platform internal — presensi, izin, dan data karyawan di satu tempat. Untuk karyawan VeloCT."
          fill
          priority
          sizes="44vw"
          className="object-cover object-bottom"
        />
      </aside>
    </main>
  );
}
