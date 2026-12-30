import { DivisionStoreProvider } from "@/features/divisions/division-store";
import { DivisionStructure } from "@/features/divisions/division-structure";

export default function DivisionsPage() {
  return (
    <DivisionStoreProvider>
      <DivisionStructure />
    </DivisionStoreProvider>
  );
}
