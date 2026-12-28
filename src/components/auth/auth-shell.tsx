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

      <aside className="relative hidden flex-col justify-end overflow-hidden bg-[var(--primary)] p-12 text-[var(--primary-foreground)] lg:flex lg:w-[44%] xl:p-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-10 flex gap-8 overflow-hidden opacity-[0.08]"
        >
          <div className="h-[140%] w-12 -translate-y-12 skew-x-[22deg] bg-[var(--primary-foreground)]" />
          <div className="h-[140%] w-12 -translate-y-12 skew-x-[22deg] bg-[var(--primary-foreground)]" />
          <div className="h-[140%] w-12 -translate-y-12 skew-x-[22deg] bg-[var(--primary-foreground)]" />
          <div className="h-[140%] w-12 -translate-y-12 skew-x-[22deg] bg-[var(--primary-foreground)]" />
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="text-xs font-semibold tracking-[0.12em] text-[var(--primary-foreground)]/85 uppercase">
            Platform Internal
          </p>
          <p className="text-4xl leading-tight font-bold tracking-tight xl:text-[42px]">
            Presensi, izin, dan data karyawan di satu tempat.
          </p>
          <p className="text-sm text-[var(--primary-foreground)]/80">
            Untuk karyawan VeloCT.
          </p>
        </div>
      </aside>
    </main>
  );
}
