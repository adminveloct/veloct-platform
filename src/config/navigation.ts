export interface NavItem {
  label: string;
  href: string;
  badge?: number;
  matchPaths?: string[];
}

export const NAVIGATION_ITEMS: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Presensi", href: "/attendance" },
  { label: "Izin", href: "/leave" },
  { label: "Persetujuan Izin", href: "/approvals" },
  { label: "Data Karyawan", href: "/employees", matchPaths: ["/divisions"] },
  { label: "Audit Log", href: "/audit-log" },
];

function matchesHref(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function isNavItemActive(
  pathname: string,
  href: string,
  matchPaths?: string[],
): boolean {
  if (matchesHref(pathname, href)) {
    return true;
  }
  return (
    matchPaths?.some((matchPath) => matchesHref(pathname, matchPath)) ?? false
  );
}

export function getActiveNavItem(pathname: string): NavItem | undefined {
  return NAVIGATION_ITEMS.find((item) =>
    isNavItemActive(pathname, item.href, item.matchPaths),
  );
}
