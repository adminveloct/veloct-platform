import Link from "next/link";

interface EmployeeSectionTabsProps {
  active: "employees" | "divisions";
}

const TABS = [
  { key: "employees", label: "Karyawan", href: "/employees" },
  { key: "divisions", label: "Divisi", href: "/divisions" },
] as const;

export function EmployeeSectionTabs({ active }: EmployeeSectionTabsProps) {
  return (
    <nav
      aria-label="Bagian Data Karyawan"
      className="flex items-center gap-6 border-b border-[var(--border)]"
    >
      {TABS.map((tab) => {
        const isActive = active === tab.key;
        return (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={
              isActive
                ? "-mb-px border-b-2 border-[var(--primary)] pb-3 text-sm font-semibold whitespace-nowrap text-[var(--primary)]"
                : "-mb-px border-b-2 border-transparent pb-3 text-sm font-medium whitespace-nowrap text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
            }
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
