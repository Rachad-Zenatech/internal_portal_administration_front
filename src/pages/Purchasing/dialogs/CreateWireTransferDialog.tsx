import { Landmark, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { WireGeneralPaymentFields } from "../fields/WireGeneralPaymentFields";
import { WireBankingFields } from "../fields/WireBankingFields";
import { AddBusinessContactDialog } from "@/components/Configurations/AddBusinessContactDialog";
import { PreviousPaymentPicker } from "./createWireTransfer/PreviousPaymentPicker";
import { PayableGlField, VendorAttachmentField } from "./createWireTransfer/PayableGlAndAttachmentFields";
import { UrgentPayableToggle } from "./createWireTransfer/UrgentPayableToggle";
import { useCreateWireTransfer, type WirePrefill } from "./createWireTransfer/useCreateWireTransfer";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** called after a wire transfer was created (so the wire page can reload its list) */
  onCreated?: () => void;
  /** start from an earlier Rent/Note payment instead of a blank form */
  prefill?: WirePrefill | null;
  /** Dialog title override, e.g. "Create a payable" */
  dialogTitle?: string;
}

/** Creates a wire transfer or accounts payable request; captures general payment & full banking clearing fields. */
export function CreateWireTransferDialog({ open, onOpenChange, onCreated, prefill, dialogTitle }: Props) {
  const s = useCreateWireTransfer(open, onOpenChange, onCreated, prefill);
  const { wire, setWire, glCode, setGlCode, setFile, fileInputRef, category, isRecurring, isSubmitting, isExtractingOcr, validationErrors, setValidationErrors, clearValidationError } = s;
  const isPayable = (dialogTitle || "").toLowerCase().includes("payable");
  const attachmentLabel = isPayable ? "Attach Vendor Bill / Invoice PDF" : "Attach Wire Invoice / Payment Receipt";
  const ocrVendorMatchProps = {
    assist: s.ocrVendorAssist,
    onSelectMatch: s.selectOcrVendorMatch,
    onCreateNewVendor: () => s.setCreateVendorModalOpen(true),
    onDismiss: s.dismissOcrVendorAssist,
  };
  const ocrLocationMatchProps = {
    assist: s.ocrLocationAssist,
    onSelectMatch: s.selectOcrLocationMatch,
    onDismiss: s.dismissOcrLocationAssist,
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      {/* sm:max-w-* is needed: the shared DialogContent sets sm:max-w-sm, which would otherwise win */}
      <DialogContent className="sm:max-w-6xl w-[95vw] max-h-[92vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl">
        <DialogHeader className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/40 shrink-0">
          <DialogTitle className="flex items-center gap-2.5 text-lg">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center text-white shadow-sm">
              <Landmark className="h-5 w-5" />
            </span>
            {dialogTitle || "Create Wire Transfer"}
          </DialogTitle>
          <DialogDescription className="sr-only">{dialogTitle || "Create a new wire transfer request"}</DialogDescription>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto px-6 py-5 space-y-5">
          {isPayable && s.canUseUrgentOverride && (
            <UrgentPayableToggle
              checked={s.isUrgentOverride}
              reason={s.urgentReason}
              onChange={(checked, note) => { s.setIsUrgentOverride(checked); s.setUrgentReason(note); }}
              disabled={isSubmitting}
            />
          )}
          {isRecurring && (
            <PreviousPaymentPicker
              category={category}
              items={s.previousPayments}
              isLoading={s.isLoadingPrevious}
              selected={s.selectedPrevious}
              onPick={s.applyPrevious}
              onClear={s.clearPrevious}
            />
          )}
          <VendorAttachmentField attachmentLabel={attachmentLabel} fileInputRef={fileInputRef} file={s.file} onFileChange={setFile} isExtractingOcr={isExtractingOcr} />
          <WireGeneralPaymentFields form={wire} setForm={setWire} validationErrors={validationErrors} onClearValidationError={clearValidationError} isSubmitting={isSubmitting} ocrVendorMatchProps={ocrVendorMatchProps} ocrLocationMatchProps={ocrLocationMatchProps} />
          <WireBankingFields form={wire} setForm={setWire} validationErrors={validationErrors} setValidationErrors={setValidationErrors} />
          <PayableGlField glCode={glCode} onGlCodeChange={setGlCode} isSubmitting={isSubmitting} />
        </div>

        <CreateWireFooter isSubmitting={isSubmitting} isUrgentOverride={s.isUrgentOverride} onClose={() => onOpenChange(false)} onSubmit={s.submit} />
      </DialogContent>

      <AddBusinessContactDialog accountSide="ap" hideTrigger open={s.createVendorModalOpen} onOpenChange={s.setCreateVendorModalOpen} initialData={s.newVendorInitialData} onCreatedContact={s.handleVendorCreatedFromOcr} />
    </Dialog>
  );
}

interface FooterProps {
  isSubmitting: boolean;
  isUrgentOverride: boolean;
  onClose: () => void;
  onSubmit: (mode: "draft" | "submit") => void;
}

function CreateWireFooter({ isSubmitting, isUrgentOverride, onClose, onSubmit }: FooterProps) {
  return (
    <DialogFooter className="mx-0 mb-0 rounded-none px-6 py-3.5 border-t border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/40 gap-2 sm:gap-2 shrink-0">
      <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting} className="cursor-pointer">
        Cancel
      </Button>
      {!isUrgentOverride && (
        <Button type="button" variant="outline" onClick={() => onSubmit("draft")} disabled={isSubmitting} className="cursor-pointer">
          Save as Draft
        </Button>
      )}
      <Button
        type="button"
        onClick={() => onSubmit("submit")}
        disabled={isSubmitting}
        className={`gap-2 cursor-pointer ${
          isUrgentOverride
            ? "bg-red-600 text-white hover:bg-red-700"
            : "bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
        }`}
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {isUrgentOverride ? "Create Urgent Payable" : "Create & Submit"}
      </Button>
    </DialogFooter>
  );
}
