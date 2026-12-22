"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MOCK_DIVISIONS, MOCK_EMPLOYEES, MOCK_POSITIONS } from "./mock-data";
import type {
  DivisionOption,
  EmployeeRecord,
  EmployeeUpdateInput,
  PositionOption,
} from "./types";

interface EmployeeStoreValue {
  employees: EmployeeRecord[];
  divisions: DivisionOption[];
  positions: PositionOption[];
  getEmployeeById: (id: string) => EmployeeRecord | undefined;
  getDivisionName: (id: string | null) => string;
  getPositionName: (id: string | null) => string;
  getManagerName: (id: string | null) => string;
  createEmployee: (input: EmployeeUpdateInput) => EmployeeRecord;
  updateEmployee: (id: string, input: EmployeeUpdateInput) => boolean;
  toggleEmployeeStatus: (id: string) => void;
}

const EmployeeStoreContext = createContext<EmployeeStoreValue | null>(null);

export function EmployeeStoreProvider({
  children,
  initialEmployees = MOCK_EMPLOYEES,
}: {
  children: ReactNode;
  initialEmployees?: EmployeeRecord[];
}) {
  const [employees, setEmployees] =
    useState<EmployeeRecord[]>(initialEmployees);

  const getEmployeeById = useCallback(
    (id: string) => employees.find((employee) => employee.id === id),
    [employees],
  );

  const getDivisionName = useCallback((id: string | null) => {
    if (!id) {
      return "-";
    }
    return MOCK_DIVISIONS.find((division) => division.id === id)?.name ?? "-";
  }, []);

  const getPositionName = useCallback((id: string | null) => {
    if (!id) {
      return "-";
    }
    return MOCK_POSITIONS.find((position) => position.id === id)?.name ?? "-";
  }, []);

  const getManagerName = useCallback(
    (id: string | null) => {
      if (!id) {
        return "-";
      }
      return employees.find((employee) => employee.id === id)?.fullName ?? "-";
    },
    [employees],
  );

  const createEmployee = useCallback(
    (input: EmployeeUpdateInput): EmployeeRecord => {
      const nextNumber = employees.length + 1;
      const padded = String(nextNumber).padStart(3, "0");
      const newEmployee: EmployeeRecord = {
        id: `emp-${padded}`,
        employeeCode: `VCT-${padded}`,
        ...input,
        status: "active",
        lastUpdatedNote: "Baru ditambahkan",
      };
      setEmployees((current) => [newEmployee, ...current]);
      return newEmployee;
    },
    [employees.length],
  );

  const updateEmployee = useCallback(
    (id: string, input: EmployeeUpdateInput) => {
      let updated = false;
      setEmployees((current) =>
        current.map((employee) => {
          if (employee.id !== id) {
            return employee;
          }
          updated = true;
          return {
            ...employee,
            ...input,
          };
        }),
      );
      return updated;
    },
    [],
  );

  const toggleEmployeeStatus = useCallback((id: string) => {
    setEmployees((current) =>
      current.map((employee) => {
        if (employee.id !== id) {
          return employee;
        }
        return {
          ...employee,
          status: employee.status === "active" ? "inactive" : "active",
        };
      }),
    );
  }, []);

  const value = useMemo<EmployeeStoreValue>(
    () => ({
      employees,
      divisions: MOCK_DIVISIONS,
      positions: MOCK_POSITIONS,
      getEmployeeById,
      getDivisionName,
      getPositionName,
      getManagerName,
      createEmployee,
      updateEmployee,
      toggleEmployeeStatus,
    }),
    [
      employees,
      getEmployeeById,
      getDivisionName,
      getPositionName,
      getManagerName,
      createEmployee,
      updateEmployee,
      toggleEmployeeStatus,
    ],
  );

  return (
    <EmployeeStoreContext.Provider value={value}>
      {children}
    </EmployeeStoreContext.Provider>
  );
}

export function useEmployeeStore(): EmployeeStoreValue {
  const context = useContext(EmployeeStoreContext);
  if (!context) {
    throw new Error(
      "useEmployeeStore must be used inside EmployeeStoreProvider",
    );
  }
  return context;
}
