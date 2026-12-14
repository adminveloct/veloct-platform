export interface NavItem {
  label: string;
  href: string;
}

export const NAVIGATION_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Presensi", href: "/attendance" },
  { label: "Izin", href: "/leave" },
  { label: "Persetujuan", href: "/approvals" },
  { label: "Karyawan", href: "/employees" },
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
