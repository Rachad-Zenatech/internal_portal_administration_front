import { ArrowLeft, Building2, CheckCircle2, Eye, FileText, Loader2, Mail, PenTool, Receipt, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Badge } from "../../components/ui/badge";
import { Textarea } from "../../components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "../../components/ui/tabs";
import HelpIcon from "../../components/ui/HelpIcon";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog";
import { SendQuoteModal } from "./modals/SendQuoteModal";
import type { ARTab } from "./accountReceivable/types";
import { useAccountReceivable } from "./accountReceivable/hooks/useAccountReceivable";
import { ARPipelineStepper } from "./accountReceivable/sections/ARPipelineStepper";
import { Tab1Overview } from "./accountReceivable/sections/Tab1Overview";
import { Tab2Quotes } from "./accountReceivable/sections/Tab2Quotes";
import { TabARCompanies } from "./accountReceivable/sections/TabARCompanies";
import { Tab4InvoicesGrouped } from "./accountReceivable/sections/Tab4InvoicesGrouped";
import { Tab5AwaitingPayment } from "./accountReceivable/sections/Tab5AwaitingPayment";
import { RecordInvoicePaymentDialog } from "./accountReceivable/sections/RecordInvoicePaymentDialog";
import { UnmatchedPaymentsDrawer } from "./accountReceivable/sections/UnmatchedPaymentsDrawer";

export default function AccountReceivablePage() {
  const s = useAccountReceivable();
  const { sendInvoiceEmailMutation, emailRecipient, setIsInvoiceEmailModalOpen, setEmailCustomMessage, emailCustomMessage, setEmailSubject, emailSubject, setEmailRecipient, selectedInvoiceForEmail, isInvoiceEmailModalOpen, setBannerSuccess, setQuoteToSend, quoteToSend, navigate, generateRenewalQuoteMutation, completedRecords, activeTab, convertInvoiceMutation, toInvoiceQuotes, allHubspotCompaniesTotal, setActiveTab, pipelineStages, bannerSuccess } = s;
  const activeStageIndex = pipelineStages.findIndex((st) => st.tab === activeTab);
  const activeStage = activeStageIndex >= 0 ? pipelineStages[activeStageIndex] : null;
  return (
    <div className="w-full">
      <div className="w-full flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
        {/* Banner Alert */}
        {bannerSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{bannerSuccess}</span>
          </div>
        )}

        {/* Header & Direct Start Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-zinc-100">
                Accounts Receivable
              </h2>
              <HelpIcon text="Track every receivable from quote to cash: create a quote, collect a signature, convert to an invoice, and record payment." />
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Start with a proposal quote or create a direct invoice, then track each step through payment collection.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => navigate("/account-receivable/generate-quote")}
              className="flex-1 sm:flex-none gap-1.5 text-xs font-semibold border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100/80 dark:border-amber-800/70 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>New Quote</span>
            </Button>
            <Button
              onClick={() => navigate("/account-receivable/generate")}
              className="flex-1 sm:flex-none gap-1.5 text-xs font-semibold shadow-sm bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5" />
              <span>New Invoice</span>
            </Button>
          </div>
        </div>

        {/* Connected Quote-to-Cash Pipeline Stepper */}
        <ARPipelineStepper s={s} />

        {/* Workspace View Switcher & Active Step Context */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as ARTab)} className="gap-0">
            <TabsList className="h-auto p-1 gap-1 bg-slate-100 dark:bg-zinc-900">
              <TabsTrigger value="overview" className="gap-1.5 text-xs px-3 py-1.5 cursor-pointer">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Overview</span>
              </TabsTrigger>
              <TabsTrigger value="hubspot_companies" className="gap-1.5 text-xs px-3 py-1.5 cursor-pointer">
                <Building2 className="w-3.5 h-3.5 text-orange-500" />
                <span>A/R Companies</span>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 border-none font-bold">
                  {allHubspotCompaniesTotal}
                </Badge>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {activeStage && (
            <div className="flex items-center gap-2 text-xs">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold ${activeStage.badgeBg}`}>
                <span>Step {activeStageIndex + 1}: {activeStage.label}</span>
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab("overview")}
                className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100 gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Overview</span>
              </Button>
            </div>
          )}
        </div>

        {/* TAB 1: OVERVIEW */}
        <Tab1Overview s={s} />

        {/* TAB 2: QUOTES */}
        <Tab2Quotes s={s} />

        {/* TAB 3: TO INVOICE */}
        {activeTab === "to_invoice" && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <PenTool className="w-4 h-4 text-amber-600" />
                    <span>Quotes Awaiting Invoice Generation</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    These quotes have been signed by the client and are ready for conversion into formal accounts receivable invoices.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 font-bold border-b border-slate-200/80">
                    <tr>
                      <th className="py-3 px-4">Quote #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Signer Name</th>
                      <th className="py-3 px-4">Signed Date</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {toInvoiceQuotes.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No signed quotes currently pending invoice generation.
                        </td>
                      </tr>
                    ) : (
                      toInvoiceQuotes.map((q) => (
                        <tr
                          key={q.id}
                          onClick={() => navigate(`/account-receivable/quotes/${q.id}`)}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-bold text-amber-700 dark:text-amber-400 hover:underline">
                            {q.quote_number}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{q.customer_name}</td>
                          <td className="py-3 px-4">{q.signer_name}</td>
                          <td className="py-3 px-4 text-slate-500 font-mono">
                            {q.signed_at ? new Date(q.signed_at).toLocaleString() : "—"}
                          </td>
                          <td className="py-3 px-4 text-right font-mono font-bold">
                            ${Number(q.total_amount).toFixed(2)} {q.currency}
                          </td>
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(`/account-receivable/quotes/${q.id}`)}
                                className="h-7 text-xs gap-1 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                <span>Details</span>
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => convertInvoiceMutation.mutate(q.id)}
                                disabled={convertInvoiceMutation.isPending}
                                className="h-7 text-xs bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-lg shadow-xs cursor-pointer gap-1"
                              >
                                <Receipt className="w-3.5 h-3.5" />
                                <span>Create Invoice</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB: A/R COMPANIES & TEMPLATES */}
        <TabARCompanies s={s} />

        {/* TAB 4: INVOICES (Grouped by A/R Customer Accordion, Default Collapsed, Sorted by Due Date) */}
        <Tab4InvoicesGrouped s={s} />

        {/* TAB 5: AWAITING PAYMENT */}
        <Tab5AwaitingPayment s={s} />

        {/* TAB 6: COMPLETED */}
        {activeTab === "completed" && (
          <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 font-bold border-b border-slate-200/80">
                    <tr>
                      <th className="py-3 px-4">Invoice #</th>
                      <th className="py-3 px-4">Customer</th>
                      <th className="py-3 px-4">Bill To / Contact</th>
                      <th className="py-3 px-4 text-right">Paid Amount</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {completedRecords.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-slate-400">
                          No completed &amp; fully paid invoices yet.
                        </td>
                      </tr>
                    ) : (
                      completedRecords.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => navigate(item.viewUrl)}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 cursor-pointer transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:underline">
                            {item.number}
                          </td>
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">{item.customer_name}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{item.contact_person}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-600">
                            ${Number(item.paid_amount).toFixed(2)} {item.currency}
                          </td>
                          <td className="py-3 px-4">
                            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-300 text-[10px]">
                              {item.status.toUpperCase().includes("PRORATED") ? "Paid (Prorated)" : "Completed & Paid"}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1.5">
                              {item.is_recurring && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => generateRenewalQuoteMutation.mutate(item.id)}
                                  disabled={generateRenewalQuoteMutation.isPending}
                                  className="h-7 text-xs gap-1 border-indigo-200 text-indigo-700 bg-indigo-50/70 hover:bg-indigo-100 dark:border-indigo-800 dark:text-indigo-300 dark:bg-indigo-950/40 cursor-pointer font-semibold"
                                  title="Generate full-term renewal quote consolidating base products and active add-ons"
                                >
                                  {generateRenewalQuoteMutation.isPending && (generateRenewalQuoteMutation.variables as any) === item.id ? (
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-600" />
                                  ) : (
                                    <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                  )}
                                  <span>Generate Next Quote</span>
                                </Button>
                              )}
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => navigate(item.viewUrl)}
                                className="h-7 text-xs gap-1 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                                <span>Details</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Send Quote Modal */}
      {quoteToSend && (
        <SendQuoteModal
          quote={quoteToSend}
          isOpen={!!quoteToSend}
          onClose={() => setQuoteToSend(null)}
          onSentSuccess={(msg) => {
            setBannerSuccess(msg);
            setTimeout(() => setBannerSuccess(null), 5000);
          }}
        />
      )}

      {/* Send Invoice Email Modal */}
      <Dialog open={isInvoiceEmailModalOpen} onOpenChange={setIsInvoiceEmailModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-600" />
              <span>Send Invoice Statement</span>
            </DialogTitle>
            <DialogDescription>
              Email invoice statement <strong>{selectedInvoiceForEmail?.invoice_number}</strong> to customer.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2 text-xs">
            <div className="space-y-1">
              <Label htmlFor="send-invoice-recipient-email" className="text-[11px] font-semibold">Recipient Email *</Label>
              <Input
                id="send-invoice-recipient-email"
                name="recipientEmail"
                type="email"
                value={emailRecipient}
                onChange={(e) => setEmailRecipient(e.target.value)}
                placeholder="client@example.com"
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="send-invoice-subject-line" className="text-[11px] font-semibold">Subject Line</Label>
              <Input
                id="send-invoice-subject-line"
                name="subjectLine"
                value={emailSubject}
                onChange={(e) => setEmailSubject(e.target.value)}
                className="h-8 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="send-invoice-custom-message" className="text-[11px] font-semibold">Custom Message (Optional)</Label>
              <Textarea
                id="send-invoice-custom-message"
                name="customMessage"
                value={emailCustomMessage}
                onChange={(e) => setEmailCustomMessage(e.target.value)}
                rows={3}
                placeholder="Add special notes or payment reminder..."
                className="text-xs"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsInvoiceEmailModalOpen(false)}
              className="text-xs rounded-xl"
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => sendInvoiceEmailMutation.mutate()}
              disabled={sendInvoiceEmailMutation.isPending || !emailRecipient.trim()}
              className="text-xs rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {sendInvoiceEmailMutation.isPending ? "Sending..." : "Send Invoice Email"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Record Invoice Payment Dialog (Centered modal dialog for invoices) */}
      <RecordInvoicePaymentDialog s={s} />

      <UnmatchedPaymentsDrawer
        open={s.isUnmatchedDrawerOpen}
        onOpenChange={s.setIsUnmatchedDrawerOpen}
        unmatched={s.unmatchedEmailPayments}
        openInvoices={s.awaitingPaymentInvoices}
        isScanning={s.isScanningEmails}
        onScan={s.handleScanEmailPayments}
        onMappedOrRecorded={async () => {
          await Promise.all([s.refetchInvoices(), s.refetchEmailMatches()]);
        }}
      />

      {/* Add Seats / Add-ons Modal from AR list */}
    </div>
  );
}

export type { ARTab } from "./accountReceivable/types";
