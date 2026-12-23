import type { ComponentType, SVGProps } from "react";

type StatusBadgeTone = "indigo" | "yellow" | "green";

interface StatusBadgeProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  tone: StatusBadgeTone;
}

const tones: Record<StatusBadgeTone, string> = {
  indigo:
    "bg-[var(--primitives-indigo-100)] text-[var(--primitives-indigo-600)]",
  yellow: "bg-[#fef6dc] text-[#7a5400]",
  green:
    "bg-[var(--primitives-green-100)] text-[var(--primitives-green-700)]",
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
