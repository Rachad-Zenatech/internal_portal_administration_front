import type { AccountReceivableState } from "../hooks/useAccountReceivable";
import { ARQuickStartSection } from "./ARQuickStartSection";
import { AROverviewSummary } from "./AROverviewSummary";

export function Tab1Overview({ s }: { s: AccountReceivableState }) {
  if (s.activeTab !== "overview") return null;

  return (
    <div className="space-y-4">
      <ARQuickStartSection s={s} />
      <AROverviewSummary s={s} />
    </div>
  );
}
