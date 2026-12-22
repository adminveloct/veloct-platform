export interface NavItem {
  label: string;
  href: string;
  badge?: number;
}

export const NAVIGATION_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Data Karyawan", href: "/employees" },
  { label: "Struktur Divisi", href: "/divisions" },
  { label: "Rekap Kehadiran", href: "/attendance" },
  { label: "Persetujuan Izin", href: "/approvals", badge: 1 },
  { label: "Audit Log", href: "/audit-log" },
];

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getActiveNavItem(pathname: string): NavItem | undefined {
  return NAVIGATION_ITEMS.find((item) => isNavItemActive(pathname, item.href));
}
