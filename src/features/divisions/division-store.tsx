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
  SAMPLE_DIVISIONS,
  SAMPLE_EMPLOYEES,
  type SampleEmployee,
} from "@/lib/mock-data/veloct-sample";
import {
  generateDivisionCode,
  getDescendantCodes,
  type DivisionInput,
  type DivisionItem,
} from "./types";

interface DivisionStoreValue {
  divisions: DivisionItem[];
  employees: SampleEmployee[];
  directMemberCounts: Map<string, number>;
  getEmployeeByCode: (code: string | null) => SampleEmployee | undefined;
  getDirectMembers: (divisionCode: string) => SampleEmployee[];
  addDivision: (input: DivisionInput) => DivisionItem;
  updateDivision: (code: string, input: DivisionInput) => boolean;
  addPosition: (divisionCode: string, positionName: string) => boolean;
}

const DivisionStoreContext = createContext<DivisionStoreValue | null>(null);

function createInitialDivisions(): DivisionItem[] {
  return SAMPLE_DIVISIONS.map((division) => {
    const explicitLead = SAMPLE_EMPLOYEES.find((employee) =>
      employee.roles.some(
        (role) =>
          role.code === "LEAD" && role.divisionCodes?.includes(division.code),
      ),
    );

    const positions = Array.from(
      new Set(
        SAMPLE_EMPLOYEES.filter(
          (employee) => employee.divisionCode === division.code,
        ).map((employee) => employee.position),
      ),
    );

    return {
      code: division.code,
      name: division.name,
      parentCode: division.parentCode,
      leadCode: explicitLead?.code ?? null,
      positions,
    };
  });
}

export function DivisionStoreProvider({ children }: { children: ReactNode }) {
  const [divisions, setDivisions] = useState<DivisionItem[]>(
    createInitialDivisions,
  );

  const directMemberCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const employee of SAMPLE_EMPLOYEES) {
      counts.set(
        employee.divisionCode,
        (counts.get(employee.divisionCode) ?? 0) + 1,
      );
    }
    return counts;
  }, []);

  const getEmployeeByCode = useCallback((code: string | null) => {
    if (!code) {
      return undefined;
    }
    return SAMPLE_EMPLOYEES.find((employee) => employee.code === code);
  }, []);

  const getDirectMembers = useCallback((divisionCode: string) => {
    return SAMPLE_EMPLOYEES.filter(
      (employee) => employee.divisionCode === divisionCode,
    );
  }, []);

  const addDivision = useCallback(
    (input: DivisionInput): DivisionItem => {
      const existingCodes = new Set(divisions.map((item) => item.code));
      const newItem: DivisionItem = {
        code: generateDivisionCode(input.name, existingCodes),
        name: input.name.trim(),
        parentCode: input.parentCode || null,
        leadCode: input.leadCode || null,
        positions: [],
      };
      setDivisions((current) => [...current, newItem]);
      return newItem;
    },
    [divisions],
  );

  const updateDivision = useCallback(
    (code: string, input: DivisionInput): boolean => {
      let updated = false;
      setDivisions((current) => {
        const descendants = getDescendantCodes(current, code);
        const safeParent =
          input.parentCode &&
          input.parentCode !== code &&
          !descendants.has(input.parentCode)
            ? input.parentCode
            : null;

        return current.map((item) => {
          if (item.code !== code) {
            return item;
          }
          updated = true;
          return {
            ...item,
            name: input.name.trim(),
            parentCode: safeParent,
            leadCode: input.leadCode || null,
          };
        });
      });
      return updated;
    },
    [],
  );

  const addPosition = useCallback(
    (divisionCode: string, positionName: string): boolean => {
      const trimmed = positionName.trim();
      if (!trimmed) {
        return false;
      }
      let added = false;
      setDivisions((current) =>
        current.map((item) => {
          if (item.code !== divisionCode) {
            return item;
          }
          const exists = item.positions.some(
            (pos) => pos.toLowerCase() === trimmed.toLowerCase(),
          );
          if (exists) {
            return item;
          }
          added = true;
          return {
            ...item,
            positions: [...item.positions, trimmed],
          };
        }),
      );
      return added;
    },
    [],
  );

  const value = useMemo<DivisionStoreValue>(
    () => ({
      divisions,
      employees: SAMPLE_EMPLOYEES,
      directMemberCounts,
      getEmployeeByCode,
      getDirectMembers,
      addDivision,
      updateDivision,
      addPosition,
    }),
    [
      divisions,
      directMemberCounts,
      getEmployeeByCode,
      getDirectMembers,
      addDivision,
      updateDivision,
      addPosition,
    ],
  );

  return (
    <DivisionStoreContext.Provider value={value}>
      {children}
    </DivisionStoreContext.Provider>
  );
}

export function useDivisionStore(): DivisionStoreValue {
  const context = useContext(DivisionStoreContext);
  if (!context) {
    throw new Error(
      "useDivisionStore must be used inside DivisionStoreProvider",
    );
  }
  return context;
}
