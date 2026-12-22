export type EmployeeLookup = (
  userId: string,
) => Promise<{ status: "active" | "inactive" } | null>;

// Akun tanpa data karyawan (mis. Super Admin dari vendor) tetap boleh masuk.
export async function canStartSession(
  userId: string,
  findEmployee: EmployeeLookup,
): Promise<boolean> {
  const employee = await findEmployee(userId);
  return employee?.status !== "inactive";
}
