import { ArrowRight, CheckCircle2, CreditCard, DollarSign, Link2 } from "lucide-react";
import { Button } from "../../../../components/ui/button";
import { Badge } from "../../../../components/ui/badge";
import type { EmailPaymentMatch } from "../../../../services/arEmailPaymentService";
import type { GeneratedInvoiceSummary } from "../../../../services/arInvoiceService";
import type { AccountReceivableState } from "../hooks/useAccountReceivable";
import { PaymentFoundBadge } from "./PaymentFoundBadge";

function AwaitingPaymentOverviewItem({
  inv,
  match,
  onOpenInvoice,
  onRecord,
}: {
  inv: GeneratedInvoiceSummary;
  match?: EmailPaymentMatch;
  onOpenInvoice: () => void;
  onRecord: (inv: GeneratedInvoiceSummary, match?: EmailPaymentMatch) => void;
}) {
  const bal = Number(inv.balance_due !== undefined ? inv.balance_due : inv.total_amount - (inv.amount_paid || 0));
  const isOverdue = (inv.status || "").toUpperCase() === "OVERDUE";

  return (
    <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div className="min-w-0 space-y-0.5">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpenInvoice}
            className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            {inv.invoice_number}
          </button>
          <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            {inv.customer_name}
          </span>
          {isOverdue && (
            <Badge className="bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800 text-[10px] px-1.5 py-0">
              Overdue
            </Badge>
          )}
        </div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2">
          {inv.invoice_date && <span>Issued {inv.invoice_date}</span>}
          {inv.due_date && (
            <>
              <span>•</span>
              <span>Due {inv.due_date}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
        <div className="text-right">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Balance Due</div>
          <div className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
            ${bal.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {inv.currency || "USD"}
          </div>
        </div>
        {match && <PaymentFoundBadge match={match} onClick={() => onRecord(inv, match)} />}
        <Button
          size="sm"
          onClick={() => onRecord(inv, match)}
          className="h-7 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs cursor-pointer gap-1"
        >
          <CreditCard className="w-3 h-3" />
          <span>Record</span>
        </Button>
      </div>
    </div>
  );
}

function ReceivablesFinancialCard({ s }: { s: AccountReceivableState }) {
  const { summaryStats, awaitingPaymentInvoices, completedRecords, allHubspotCompaniesTotal } = s;
  const currencyEntries = Object.entries(summaryStats?.outstanding_by_currency || {});
  const totalOutstanding = summaryStats?.total_outstanding || 0;

  return (
    <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 flex flex-col justify-between gap-4">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            <span>Receivables Snapshot</span>
          </h3>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">USD Equivalent</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Total Outstanding</span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono mt-1">
            ${totalOutstanding.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Across all open proposals and unpaid invoices</p>
        </div>

        {currencyEntries.length > 0 && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Outstanding by Currency
            </span>
            <div className="grid grid-cols-2 gap-2">
              {currencyEntries.map(([curr, amt]) => (
                <div key={curr} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">{curr}</span>
                  <div className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-0.5">
                    ${amt.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
        <div className="p-2 rounded-lg bg-slate-50/70 dark:bg-slate-800/30">
          <div className="text-sm font-extrabold text-fuchsia-600 dark:text-fuchsia-400 tabular-nums">{awaitingPaymentInvoices.length}</div>
          <div className="text-[10px] text-slate-500">Unpaid</div>
        </div>
        <div className="p-2 rounded-lg bg-slate-50/70 dark:bg-slate-800/30">
          <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">{completedRecords.length}</div>
          <div className="text-[10px] text-slate-500">Paid</div>
        </div>
        <div className="p-2 rounded-lg bg-slate-50/70 dark:bg-slate-800/30">
          <div className="text-sm font-extrabold text-slate-800 dark:text-slate-200 tabular-nums">{allHubspotCompaniesTotal}</div>
          <div className="text-[10px] text-slate-500">Companies</div>
        </div>
      </div>
    </div>
  );
}

export function AROverviewSummary({ s }: { s: AccountReceivableState }) {
  const {
    navigate,
    awaitingPaymentInvoices,
    emailMatchesByInvoice,
    handleOpenRecordInvoicePayment,
    unmatchedEmailCount,
    setActiveTab,
    setIsUnmatchedDrawerOpen,
  } = s;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
              <span>Awaiting Payment</span>
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 bg-fuchsia-100 text-fuchsia-800 dark:bg-fuchsia-900/50 dark:text-fuchsia-200 border-none font-bold">
                {awaitingPaymentInvoices.length}
              </Badge>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Open invoices with an unpaid balance ready for payment recording.
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {unmatchedEmailCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsUnmatchedDrawerOpen(true)}
                className="h-7 text-[11px] rounded-lg gap-1 border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 cursor-pointer"
              >
                <Link2 className="w-3 h-3" />
                <span>Unmatched ({unmatchedEmailCount})</span>
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("awaiting_payment")}
              className="h-7 text-[11px] rounded-lg gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {awaitingPaymentInvoices.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center space-y-1.5">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 mx-auto" />
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200">No invoices awaiting payment</div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              All issued invoices have been paid in full.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
            {awaitingPaymentInvoices.map((inv) => (
              <AwaitingPaymentOverviewItem
                key={inv.id}
                inv={inv}
                match={emailMatchesByInvoice[inv.id]}
                onOpenInvoice={() => navigate(`/account-receivable/generate?invoiceId=${encodeURIComponent(inv.id)}`)}
                onRecord={handleOpenRecordInvoicePayment}
              />
            ))}
          </div>
        )}
      </div>

      <ReceivablesFinancialCard s={s} />
    </div>
  );
}
