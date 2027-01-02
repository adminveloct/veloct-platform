import { ApprovalsPanel } from "@/features/approvals/approvals-panel";
import { ApprovalsStoreProvider } from "@/features/approvals/approvals-store";

export default function ApprovalsPage() {
  return (
    <ApprovalsStoreProvider>
      <ApprovalsPanel />
    </ApprovalsStoreProvider>
  );
}
