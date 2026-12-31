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
  type CreateLeaveRequestInput,
  type LeaveRequestItem,
  SAMPLE_APPLICANT_CODE,
  createInitialLeaveRequests,
  getApplicantWithApprover,
} from "./types";

interface LeaveStoreValue {
  requests: LeaveRequestItem[];
  submitRequest: (input: CreateLeaveRequestInput) => LeaveRequestItem;
  cancelRequest: (id: string) => void;
}

const LeaveStoreContext = createContext<LeaveStoreValue | null>(null);

export function LeaveStoreProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<LeaveRequestItem[]>(() =>
    createInitialLeaveRequests(),
  );

  const submitRequest = useCallback(
    (input: CreateLeaveRequestInput): LeaveRequestItem => {
      const { applicant, approver } = getApplicantWithApprover();
      const newItem: LeaveRequestItem = {
        id: `lv-sample-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        employeeCode: applicant?.code ?? SAMPLE_APPLICANT_CODE,
        startDate: input.startDate,
        endDate: input.endDate,
        reason: input.reason.trim(),
        approverCode: approver?.code ?? "VCT-006",
        status: "pending",
        decisionNote: null,
      };
      setRequests((prev) => [newItem, ...prev]);
      return newItem;
    },
    [],
  );

  const cancelRequest = useCallback((id: string) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id &&
        item.employeeCode === SAMPLE_APPLICANT_CODE &&
        item.status === "pending"
          ? { ...item, status: "cancelled" }
          : item,
      ),
    );
  }, []);

  const value = useMemo(
    () => ({ requests, submitRequest, cancelRequest }),
    [requests, submitRequest, cancelRequest],
  );

  return (
    <LeaveStoreContext.Provider value={value}>
      {children}
    </LeaveStoreContext.Provider>
  );
}

export function useLeaveStore() {
  const ctx = useContext(LeaveStoreContext);
  if (!ctx) {
    throw new Error("useLeaveStore harus dipakai di dalam LeaveStoreProvider.");
  }
  return ctx;
}
