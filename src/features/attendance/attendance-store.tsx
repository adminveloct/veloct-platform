"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_CHECK_IN_TIME,
  DEMO_CHECK_OUT_TIME,
  DEMO_CURRENT_TIME,
  DEMO_DEFAULT_EMPLOYEE_CODE,
  DEMO_TODAY,
  MOCK_ATTENDANCE_RECORDS,
} from "./mock-data";
import type { AttendanceRecord, CheckInInput } from "./types";

interface AttendanceStoreValue {
  records: AttendanceRecord[];
  activeEmployeeCode: string;
  setActiveEmployeeCode: (code: string) => void;
  todayDate: string;
  currentTime: string;
  todayRecord: AttendanceRecord | undefined;
  checkIn: (input: CheckInInput) => AttendanceRecord;
  checkOut: () => AttendanceRecord | undefined;
  resetDemo: () => void;
}

const AttendanceStoreContext = createContext<AttendanceStoreValue | null>(null);

export function AttendanceStoreProvider({
  children,
  initialRecords = MOCK_ATTENDANCE_RECORDS,
  initialEmployeeCode = DEMO_DEFAULT_EMPLOYEE_CODE,
  todayDate = DEMO_TODAY,
  checkInTime = DEMO_CHECK_IN_TIME,
  currentTime = DEMO_CURRENT_TIME,
  checkOutTime = DEMO_CHECK_OUT_TIME,
}: {
  children: ReactNode;
  initialRecords?: AttendanceRecord[];
  initialEmployeeCode?: string;
  todayDate?: string;
  checkInTime?: string;
  currentTime?: string;
  checkOutTime?: string;
}) {
  const [records, setRecords] = useState<AttendanceRecord[]>(initialRecords);
  const [activeEmployeeCode, setActiveEmployeeCode] =
    useState(initialEmployeeCode);

  const todayRecord = useMemo(
    () =>
      records.find(
        (record) =>
          record.employeeCode === activeEmployeeCode &&
          record.workDate === todayDate,
      ),
    [records, activeEmployeeCode, todayDate],
  );

  const checkIn = useCallback(
    (input: CheckInInput): AttendanceRecord => {
      const existing = records.find(
        (record) =>
          record.employeeCode === activeEmployeeCode &&
          record.workDate === todayDate,
      );
      if (existing) {
        return existing;
      }

      const newRecord: AttendanceRecord = {
        id: `att-${activeEmployeeCode.toLowerCase()}-${todayDate}`,
        employeeCode: activeEmployeeCode,
        workDate: todayDate,
        checkInAt: checkInTime,
        checkOutAt: null,
        workLocation: input.workLocation,
        projectCode:
          input.workLocation === "client_site" ? input.projectCode : null,
        status: "present",
        lateMinutes: 0,
        note: input.note?.trim() ? input.note.trim() : null,
      };

      setRecords((current) => [newRecord, ...current]);
      return newRecord;
    },
    [records, activeEmployeeCode, todayDate, checkInTime],
  );

  const checkOut = useCallback((): AttendanceRecord | undefined => {
    let updated: AttendanceRecord | undefined;
    setRecords((current) =>
      current.map((record) => {
        if (
          record.employeeCode !== activeEmployeeCode ||
          record.workDate !== todayDate ||
          !record.checkInAt ||
          record.checkOutAt
        ) {
          return record;
        }
        updated = {
          ...record,
          checkOutAt: checkOutTime,
        };
        return updated;
      }),
    );
    return updated;
  }, [activeEmployeeCode, todayDate, checkOutTime]);

  const resetDemo = useCallback(() => {
    setRecords(initialRecords);
  }, [initialRecords]);

  const value = useMemo<AttendanceStoreValue>(
    () => ({
      records,
      activeEmployeeCode,
      setActiveEmployeeCode,
      todayDate,
      currentTime,
      todayRecord,
      checkIn,
      checkOut,
      resetDemo,
    }),
    [
      records,
      activeEmployeeCode,
      todayDate,
      currentTime,
      todayRecord,
      checkIn,
      checkOut,
      resetDemo,
    ],
  );

  return (
    <AttendanceStoreContext.Provider value={value}>
      {children}
    </AttendanceStoreContext.Provider>
  );
}

export function useAttendanceStore(): AttendanceStoreValue {
  const context = useContext(AttendanceStoreContext);
  if (!context) {
    throw new Error(
      "useAttendanceStore must be used inside AttendanceStoreProvider",
    );
  }
  return context;
}
