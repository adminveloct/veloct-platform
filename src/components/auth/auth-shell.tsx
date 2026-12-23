import Image from "next/image";
import type { ReactNode } from "react";

interface AuthShellProps {
  children: ReactNode;
}

export function AuthShell({ children }: AuthShellProps) {
  return (
    <main className="flex min-h-dvh bg-[var(--background)] lg:h-dvh lg:overflow-hidden">
      <div className="flex w-full flex-col overflow-y-auto px-6 py-6 lg:w-[56%] lg:px-16">
        <div className="flex flex-1 flex-col items-center justify-center">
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

          <div className="w-full max-w-sm space-y-4 py-6">{children}</div>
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
