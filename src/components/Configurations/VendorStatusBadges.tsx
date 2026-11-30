import { AlertCircle, CheckCircle2, Clock, Loader2, RefreshCw, ShieldAlert, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { useRetryQuickBooksVendorSync, useVerifyBusinessContact } from "@/hooks/useBusinessContact";
import type { BusinessContactReference } from "@/types/businessContact";

function formatShortDate(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function VendorStatusBadges({ contact }: { contact: BusinessContactReference }) {
  const retrySync = useRetryQuickBooksVendorSync();
  const verifyMutation = useVerifyBusinessContact();

  const isAp = contact.contact_type !== "customer" && contact.account_number !== "1100";
  if (!isAp) return null;

  const isNew = Boolean(contact.is_new);
  const syncStatus = (contact.quickbooks_sync_status || "").toUpperCase();
  const isPendingSync = syncStatus === "PENDING_SYNC";
  const isSyncFailed = syncStatus === "SYNC_FAILED";
  const isSyncedQb = syncStatus === "SYNCED" && Boolean(contact.quickbooks_vendor_id);
  const isPendingVerification =
    Boolean(contact.is_pending_verification) ||
    (contact.verification_status || "").toUpperCase() === "PENDING_VERIFICATION";

  if (!isNew && !isPendingSync && !isSyncFailed && !isSyncedQb && !isPendingVerification) {
    return null;
  }

  const handleRetry = async () => {
    try {
      const res = await retrySync.mutateAsync(contact.id);
      if ((res.quickbooks_sync_status || "").toUpperCase() === "SYNCED") {
        toast.success(`Synced "${contact.display_name}" to QuickBooks`);
      } else {
        toast.error(res.quickbooks_sync_error || "QuickBooks sync failed");
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to retry QuickBooks sync");
    }
  };

  const handleVerify = async () => {
    try {
      await verifyMutation.mutateAsync({ id: contact.id, status: "VERIFIED" });
      toast.success(`Verified "${contact.display_name}"`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to complete verification");
    }
  };

  const newTooltip = contact.new_until
    ? `New until ${formatShortDate(contact.new_until)} (${contact.source === "QUICKBOOKS" ? "Created in QuickBooks" : "Created in App"})`
    : "Newly created within the past 30 days";

  return (
    <div className="mt-1 flex flex-wrap items-center gap-1">
      {isNew && (
        <Badge
          title={newTooltip}
          className="h-5 gap-1 px-1.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
        >
          <Sparkles className="h-2.5 w-2.5" />
          New
        </Badge>
      )}

      {isPendingSync && (
        <Badge
          title="Waiting to create vendor in QuickBooks"
          className="h-5 gap-1 px-1.5 text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800"
        >
          <Clock className="h-2.5 w-2.5" />
          Pending sync
        </Badge>
      )}

      {isSyncFailed && (
        <span className="inline-flex items-center gap-1">
          <Badge
            title={contact.quickbooks_sync_error || "QuickBooks creation failed"}
            className="h-5 gap-1 px-1.5 text-[10px] font-semibold bg-red-100 text-red-800 border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800"
          >
            <AlertCircle className="h-2.5 w-2.5" />
            Sync failed
          </Badge>
          <button
            type="button"
            onClick={handleRetry}
            disabled={retrySync.isPending}
            title="Retry syncing this vendor to QuickBooks"
            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-red-700 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-950/50 border border-red-200 dark:border-red-800 cursor-pointer disabled:opacity-50"
          >
            {retrySync.isPending ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <RefreshCw className="h-2.5 w-2.5" />}
            Retry
          </button>
        </span>
      )}

      {isPendingVerification && (
        <span className="inline-flex items-center gap-1">
          <Badge
            title="Awaiting AP verification review"
            className="h-5 gap-1 px-1.5 text-[10px] font-semibold bg-violet-100 text-violet-800 border border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800"
          >
            <ShieldAlert className="h-2.5 w-2.5" />
            Pending verification
          </Badge>
          <button
            type="button"
            onClick={handleVerify}
            disabled={verifyMutation.isPending}
            title="Mark vendor as verified"
            className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-950/50 border border-violet-200 dark:border-violet-800 cursor-pointer disabled:opacity-50"
          >
            {verifyMutation.isPending ? <Loader2 className="h-2.5 w-2.5 animate-spin" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
            Verify
          </button>
        </span>
      )}

      {isSyncedQb && (
        <Badge
          variant="outline"
          title={`Linked to QuickBooks Vendor #${contact.quickbooks_vendor_id}`}
          className="h-5 px-1.5 text-[10px] font-medium text-sky-700 border-sky-200 bg-sky-50/70 dark:text-sky-300 dark:border-sky-800 dark:bg-sky-950/40"
        >
          QB #{contact.quickbooks_vendor_id}
        </Badge>
      )}
    </div>
  );
}
