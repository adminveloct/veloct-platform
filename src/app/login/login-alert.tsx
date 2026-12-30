import {
  AlertCircleIcon,
  ClockCircleIcon,
  InfoCircleIcon,
} from "@/components/icons";

export type LoginAlertVariant = "error" | "warning" | "info";

interface LoginAlertProps {
  variant: LoginAlertVariant;
  title: string;
  description: string;
}

const styles: Record<LoginAlertVariant, { container: string; icon: string }> = {
  error: {
    container: "bg-[var(--destructive-subtle)]",
    icon: "text-[var(--destructive-subtle-foreground)]",
  },
  warning: {
    container: "bg-[var(--warning-subtle)]",
    icon: "text-[var(--warning-subtle-foreground)]",
  },
  info: {
    container: "bg-[var(--info-subtle)]",
    icon: "text-[var(--info-subtle-foreground)]",
  },
};

const icons = {
  error: AlertCircleIcon,
  warning: ClockCircleIcon,
  info: InfoCircleIcon,
};

export const loginAlertMessages = {
  salahPassword: {
    variant: "error",
    title: "Email atau password salah",
    description:
      "Periksa lagi, lalu coba masuk. Percobaan berulang akan dibatasi.",
  },
  terlaluBanyakPercobaan: {
    variant: "warning",
    title: "Terlalu banyak percobaan",
    description: "Coba lagi beberapa menit lagi.",
  },
  akunDinonaktifkan: {
    variant: "error",
    title: "Akun dinonaktifkan",
    description: "Anda tidak dapat masuk. Hubungi Admin HR bila ini keliru.",
  },
  sesiBerakhir: {
    variant: "info",
    title: "Sesi Anda berakhir",
    description:
      "Anda tidak aktif selama 7 hari. Masuk lagi untuk melanjutkan.",
  },
  googleBelumTerdaftar: {
    variant: "error",
    title: "Akun Google belum terdaftar",
    description:
      "Email akun itu belum terdaftar sebagai karyawan. Minta Admin HR mendaftarkannya.",
  },
} as const satisfies Record<
  string,
  { variant: LoginAlertVariant; title: string; description: string }
>;

export function LoginAlert({ variant, title, description }: LoginAlertProps) {
  const Icon = icons[variant];
  const { container, icon } = styles[variant];

  return (
    <div role="alert" className={`flex gap-3 rounded-xl p-4 ${container}`}>
      <Icon className={`mt-0.5 shrink-0 ${icon}`} />
      <div className="space-y-1">
        <p className="text-sm font-bold text-[var(--foreground)]">{title}</p>
        <p className="text-sm text-[var(--muted-foreground)]">{description}</p>
      </div>
    </div>
  );
}
