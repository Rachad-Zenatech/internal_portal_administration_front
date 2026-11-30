import { ArrowLeftRight, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSyncBusinessContacts, useSyncQuickBooksVendors } from "@/hooks/useBusinessContact";

export function PayableContactsHeaderActions() {
  const financeSync = useSyncBusinessContacts();
  const qbSync = useSyncQuickBooksVendors();

  const handleFinanceSync = async () => {
    try {
      const res = await financeSync.mutateAsync();
      toast.success(`Synced ${res.synced ?? 0} contact(s) from Finance`);
    } catch (e: any) {
      toast.error(e?.message || "Failed to sync contacts from Finance");
    }
  };

  const handleQuickBooksSync = async () => {
    try {
      const res = await qbSync.mutateAsync();
      const parts: string[] = [];
      if (res.created_from_qb) parts.push(`${res.created_from_qb} added from QB`);
      if (res.updated_from_qb) parts.push(`${res.updated_from_qb} updated from QB`);
      if (res.pushed_to_qb) parts.push(`${res.pushed_to_qb} pushed to QB`);
      const summary = parts.length > 0 ? parts.join(" • ") : `${res.total_qb_vendors} QB vendors checked`;
      if (res.push_failed > 0) {
        toast.warning(`QuickBooks sync complete (${summary}; ${res.push_failed} failed to push)`);
      } else {
        toast.success(`QuickBooks vendor sync complete (${summary})`);
      }
    } catch (e: any) {
      toast.error(e?.message || "Failed to sync QuickBooks vendors");
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="default"
        size="sm"
        onClick={handleQuickBooksSync}
        disabled={qbSync.isPending}
        className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
      >
        <ArrowLeftRight className={`h-4 w-4 ${qbSync.isPending ? "animate-spin" : ""}`} />
        {qbSync.isPending ? "Syncing QuickBooks..." : "Sync QuickBooks Vendors"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleFinanceSync}
        disabled={financeSync.isPending}
        className="gap-2 cursor-pointer"
      >
        <RefreshCw className={`h-4 w-4 ${financeSync.isPending ? "animate-spin" : ""}`} />
        {financeSync.isPending ? "Syncing from Finance..." : "Sync from Finance"}
      </Button>
    </div>
  );
}
