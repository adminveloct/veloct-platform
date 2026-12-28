import type { ComponentType, SVGProps } from "react";

type StatusBadgeTone = "indigo" | "yellow" | "green";

interface StatusBadgeProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: StatusBadgeTone;
}

const tones: Record<StatusBadgeTone, string> = {
  indigo: "bg-[var(--accent)] text-[var(--accent-foreground)]",
  yellow: "bg-[var(--warning-subtle)] text-[var(--warning-subtle-foreground)]",
  green: "bg-[var(--success-subtle)] text-[var(--success-subtle-foreground)]",
};

export function StatusBadge({ icon: Icon, tone }: StatusBadgeProps) {
  return (
    <div
      className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${tones[tone]}`}
    >
      <Icon />
    </div>
  );
}
