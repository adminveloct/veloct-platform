import { Suspense } from "react";
import { EmployeeDetail } from "@/features/employees/employee-detail";

async function EmployeeDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EmployeeDetail employeeId={id} />;
}

export default function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Memuat data karyawan...
        </p>
      }
    >
      <EmployeeDetailLoader params={params} />
    </Suspense>
  );
}
