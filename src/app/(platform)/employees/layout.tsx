import type { ReactNode } from "react";
import { EmployeeStoreProvider } from "@/features/employees/employee-store";

export default function EmployeesLayout({ children }: { children: ReactNode }) {
  return <EmployeeStoreProvider>{children}</EmployeeStoreProvider>;
}
