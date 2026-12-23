import { Suspense } from "react";
import { EmployeeEditForm } from "@/features/employees/employee-edit-form";

async function EmployeeEditLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EmployeeEditForm employeeId={id} />;
}

export default function EmployeeEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Memuat formulir ubah data...
        </p>
      }
    >
      <EmployeeEditLoader params={params} />
    </Suspense>
  );
}
