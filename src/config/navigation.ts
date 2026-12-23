export interface NavItem {
  label: string;
  href: string;
  badge?: number;
}

export const NAVIGATION_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Presensi", href: "/attendance" },
  { label: "Izin", href: "/leave" },
  { label: "Persetujuan Izin", href: "/approvals" },
  { label: "Data Karyawan", href: "/employees" },
  { label: "Struktur Divisi", href: "/divisions" },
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
