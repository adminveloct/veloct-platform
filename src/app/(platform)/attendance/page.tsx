import { AttendancePanel } from "@/features/attendance/attendance-panel";
import { AttendanceStoreProvider } from "@/features/attendance/attendance-store";

export default function AttendancePage() {
  return (
    <AttendanceStoreProvider>
      <AttendancePanel />
    </AttendanceStoreProvider>
  );
}
