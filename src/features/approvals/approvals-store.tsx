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
  type LeaveRequestItem,
  createInitialLeaveRequests,
} from "@/features/leave/types";

export const SAMPLE_APPROVER_CODE = "VCT-004";

export type ApprovalDecision = "approved" | "rejected";

export interface DecisionFeedback {
  employeeCode: string;
  decision: ApprovalDecision;
  note: string | null;
}

interface ApprovalsStoreValue {
  requests: LeaveRequestItem[];
  lastDecision: DecisionFeedback | null;
  decideRequest: (
    id: string,
    decision: ApprovalDecision,
    note: string,
  ) => boolean;
}

interface ApprovalsStoreProviderProps {
  children: ReactNode;
  initialRequests?: LeaveRequestItem[];
}

const ApprovalsStoreContext = createContext<ApprovalsStoreValue | null>(null);

export function ApprovalsStoreProvider({
  children,
  initialRequests,
}: ApprovalsStoreProviderProps) {
  const [requests, setRequests] = useState<LeaveRequestItem[]>(
    () => initialRequests ?? createInitialLeaveRequests(),
  );
  const [lastDecision, setLastDecision] = useState<DecisionFeedback | null>(
    null,
  );

  const decideRequest = useCallback(
    (id: string, decision: ApprovalDecision, note: string): boolean => {
      const trimmedNote = note.trim();
      const target = requests.find((item) => item.id === id);
      if (
        !target ||
        target.status !== "pending" ||
        target.approverCode !== SAMPLE_APPROVER_CODE ||
        target.employeeCode === SAMPLE_APPROVER_CODE
      ) {
        return false;
      }
      if (decision === "rejected" && !trimmedNote) {
        return false;
      }

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id &&
          item.status === "pending" &&
          item.approverCode === SAMPLE_APPROVER_CODE &&
          item.employeeCode !== SAMPLE_APPROVER_CODE
            ? {
                ...item,
                status: decision,
                decisionNote: trimmedNote || null,
              }
            : item,
        ),
      );
      setLastDecision({
        employeeCode: target.employeeCode,
        decision,
        note: trimmedNote || null,
      });
      return true;
    },
    [requests],
  );

  const value = useMemo(
    () => ({ requests, lastDecision, decideRequest }),
    [requests, lastDecision, decideRequest],
  );

  return (
    <ApprovalsStoreContext.Provider value={value}>
      {children}
    </ApprovalsStoreContext.Provider>
  );
}

export function useApprovalsStore() {
  const ctx = useContext(ApprovalsStoreContext);
  if (!ctx) {
    throw new Error(
      "useApprovalsStore harus dipakai di dalam ApprovalsStoreProvider.",
    );
  }
  return ctx;
}
