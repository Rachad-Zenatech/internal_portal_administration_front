import type { BusinessContactReference } from "@/types/businessContact";

export type VendorStatusFilter = "all" | "new" | "pending_verification" | "sync_issues";

export function filterApContactsByStatus(
  contacts: BusinessContactReference[],
  filter: VendorStatusFilter
): BusinessContactReference[] {
  if (filter === "new") return contacts.filter((c) => Boolean(c.is_new));
  if (filter === "pending_verification") {
    return contacts.filter(
      (c) => Boolean(c.is_pending_verification) || (c.verification_status || "").toUpperCase() === "PENDING_VERIFICATION"
    );
  }
  if (filter === "sync_issues") {
    return contacts.filter((c) => {
      const s = (c.quickbooks_sync_status || "").toUpperCase();
      return s === "PENDING_SYNC" || s === "SYNC_FAILED";
    });
  }
  return contacts;
}

export function VendorFilterBar({
  contacts,
  value,
  onChange,
}: {
  contacts: BusinessContactReference[];
  value: VendorStatusFilter;
  onChange: (next: VendorStatusFilter) => void;
}) {
  const newCount = filterApContactsByStatus(contacts, "new").length;
  const verifyCount = filterApContactsByStatus(contacts, "pending_verification").length;
  const syncIssueCount = filterApContactsByStatus(contacts, "sync_issues").length;

  const chips: Array<{ id: VendorStatusFilter; label: string; count: number }> = [
    { id: "all", label: "All", count: contacts.length },
    { id: "new", label: "New (30d)", count: newCount },
    { id: "pending_verification", label: "Pending verification", count: verifyCount },
    { id: "sync_issues", label: "Pending / Failed QB sync", count: syncIssueCount },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {chips.map((chip) => {
        const active = value === chip.id;
        return (
          <button
            key={chip.id}
            type="button"
            onClick={() => onChange(chip.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
              active
                ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 dark:border-white"
                : "bg-background text-muted-foreground border-border hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <span>{chip.label}</span>
            <span className={`text-[10px] font-bold ${active ? "opacity-80" : "opacity-65"}`}>
              {chip.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
