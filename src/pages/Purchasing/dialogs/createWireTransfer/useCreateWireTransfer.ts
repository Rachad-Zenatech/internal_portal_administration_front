import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/lib/AuthContext";
import { resolveUserDepartment } from "@/lib/userDepartment";
import { useRolesList, useUsersList } from "@/hooks/usePurchasing";
import { apiClient } from "@/services/apiClient";
import { createRequest, getPreviousWirePayments, transitionRequest, uploadAttachments } from "@/services/purchasingService";
import type { PreviousWirePayment, RequestCreateInput, WireTransferInput } from "@/types/purchasing";
import { EMPTY_FORM, EMPTY_WIRE_FORM } from "../../purchaseRequests/constants";
import { isRecurringWireCategory } from "../../utils/purchasingMeta";
import { validatePopulatedClearingCodes } from "../../fields/wireBankingFields/clearingCodeValidation";
import type { OcrVendorAssistState, OcrVendorCandidate } from "../../fields/OcrVendorMatchPanel";
import type { OcrLocationAssistState, OcrLocationCandidate } from "../../fields/OcrLocationMatchPanel";
import type { AddBusinessContactInitialData } from "@/components/Configurations/AddBusinessContactDialog";
import type { BusinessContactReference } from "@/types/businessContact";
import { applyVendorCandidateToWire, buildOcrUpdatePlan, type InvoiceOcrApiResponse } from "./ocrInvoiceMapper";

const toLocalIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const todayIso = () => toLocalIso(new Date());

const tomorrowIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toLocalIso(d);
};

/** Same day of the next month ("2026-03-31" -> "2026-04-30"), for the due date of the next rent/note payment. */
export function addOneMonth(iso: string | null | undefined): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return "";
  const lastDay = new Date(y, m + 1, 0).getDate();
  const next = new Date(y, m, Math.min(d, lastDay));
  const mm = String(next.getMonth() + 1).padStart(2, "0");
  const dd = String(next.getDate()).padStart(2, "0");
  return `${next.getFullYear()}-${mm}-${dd}`;
}

/** Open the dialog already filled from an earlier Rent/Note payment ("Create next payment"). */
export type WirePrefill = { requestId: number; category: string };

export function useCreateWireTransfer(open: boolean, onOpenChange: (open: boolean) => void, onCreated?: () => void, prefill?: WirePrefill | null) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, roles, workflow_roles } = useAuth();
  const { data: usersList = [] } = useUsersList();
  const { data: rolesList = [] } = useRolesList();

  const [wire, setWire] = useState<WireTransferInput>({ ...EMPTY_WIRE_FORM });
  const [title, setTitle] = useState("");
  const [requester, setRequester] = useState("");
  const [department, setDepartment] = useState("");
  const [glCode, setGlCode] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [selectedPrevious, setSelectedPrevious] = useState<PreviousWirePayment | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isExtractingOcr, setIsExtractingOcr] = useState(false);
  const [isUrgentOverride, setIsUrgentOverride] = useState(false);
  const [urgentReason, setUrgentReason] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, boolean>>({});
  const [ocrVendorAssist, setOcrVendorAssist] = useState<OcrVendorAssistState | null>(null);
  const [ocrLocationAssist, setOcrLocationAssist] = useState<OcrLocationAssistState | null>(null);
  const [createVendorModalOpen, setCreateVendorModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const prefillApplied = useRef(false);

  const clearValidationError = useCallback((field: string) => {
    setValidationErrors((prev) => (prev[field] ? { ...prev, [field]: false } : prev));
  }, []);

  const selectOcrVendorMatch = useCallback((cand: OcrVendorCandidate) => {
    setWire((prev) => applyVendorCandidateToWire(prev, cand));
    setOcrVendorAssist(null);
    setValidationErrors((prev) => ({ ...prev, vendor: false }));
    toast.success(`Selected existing vendor "${cand.display_name}"`);
  }, []);

  const dismissOcrVendorAssist = useCallback(() => setOcrVendorAssist(null), []);

  const selectOcrLocationMatch = useCallback((cand: OcrLocationCandidate) => {
    setWire((prev) => ({ ...prev, pay_from: cand.name }));
    setOcrLocationAssist(null);
    setValidationErrors((prev) => ({ ...prev, pay_from: false }));
    toast.success(`Selected location "${cand.name}"`);
  }, []);

  const dismissOcrLocationAssist = useCallback(() => setOcrLocationAssist(null), []);

  const newVendorInitialData = useMemo<AddBusinessContactInitialData | null>(() => {
    if (!ocrVendorAssist) return null;
    return {
      display_name: ocrVendorAssist.extractedVendorName || wire.vendor || "",
      full_name: ocrVendorAssist.extractedVendorName || wire.vendor || "",
      email: ocrVendorAssist.extractedEmail || wire.vendor_email || "",
      phone_numbers: ocrVendorAssist.extractedPhone || "",
      payment_terms: ocrVendorAssist.extractedTerms || wire.pay_date || "",
      bill_address: ocrVendorAssist.extractedAddress || wire.vendor_address || "",
    };
  }, [ocrVendorAssist, wire.vendor, wire.vendor_email, wire.pay_date, wire.vendor_address]);

  const handleVendorCreatedFromOcr = useCallback((created: BusinessContactReference) => {
    setWire((prev) => ({
      ...prev,
      vendor: created.display_name || prev.vendor,
      vendor_email: created.email || prev.vendor_email,
      vendor_address: created.bill_address || prev.vendor_address,
      pay_date: created.payment_terms || prev.pay_date,
    }));
    setOcrVendorAssist(null);
    setValidationErrors((prev) => ({ ...prev, vendor: false }));
  }, []);

  const canUseUrgentOverride = useMemo(
    () =>
      Boolean(user?.is_super_admin) ||
      (roles ?? []).some((r) => String(r.code || "").toUpperCase() === "SUPER_ADMIN") ||
      (workflow_roles ?? []).some((r) => String(r).toUpperCase().includes("TREASURY")),
    [user?.is_super_admin, roles, workflow_roles],
  );

  const category = wire.category || "Others";
  const isRecurring = isRecurringWireCategory(category);

  // previous payments of Rent / Note series, used to pre-fill the next one
  const previousQuery = useQuery({
    queryKey: ["wire-previous-payments", category],
    queryFn: () => getPreviousWirePayments(category),
    enabled: open && isRecurring,
    staleTime: 30 * 1000,
  });
  const previousPayments = useMemo(() => previousQuery.data?.items ?? [], [previousQuery.data]);

  // fresh form every time the dialog opens
  useEffect(() => {
    if (!open) return;
    const name = user?.full_name || user?.email || "";
    const matched = usersList.find(
      (u) => (u.full_name && u.full_name.toLowerCase() === name.toLowerCase().trim()) || (u.email && u.email.toLowerCase() === name.toLowerCase().trim()) || (user?.id && u.id === user.id),
    );
    const effectiveRoles = rolesList.length > 0 ? rolesList : roles;
    const dept = matched
      ? resolveUserDepartment(matched, effectiveRoles)
      : resolveUserDepartment({ ...user, roles }, effectiveRoles) || (user?.department && String(user.department).toUpperCase() !== "REQUESTER" ? user.department : "") || "";
    prefillApplied.current = false;
    setWire({
      ...EMPTY_WIRE_FORM,
      category: prefill?.category || EMPTY_WIRE_FORM.category,
      entry_date: todayIso(),
      payment_date: todayIso(),
      invoice_date: "",
      customer_account_number: "",
      routing_method: "WIRE",
    });
    setTitle("");
    setRequester(name);
    setDepartment(dept || "");
    setGlCode("");
    setFile(null);
    setSelectedPrevious(null);
    setIsUrgentOverride(false);
    setUrgentReason("");
    setValidationErrors({});
    setOcrVendorAssist(null);
    setOcrLocationAssist(null);
    setCreateVendorModalOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // switching the payment type drops a template that belongs to another type
  useEffect(() => {
    if (selectedPrevious && selectedPrevious.category !== category) setSelectedPrevious(null);
  }, [category, selectedPrevious]);

  /** Use the latest payment of a series as the template: bank details and vendor come along, dates/invoice start blank. */
  const applyPrevious = useCallback((p: PreviousWirePayment) => {
    setSelectedPrevious(p);
    const prevMethod =
      (p.wire?.routing_method || (p.wire?.routing_ach && !p.wire?.routing_wire ? "ACH" : "WIRE")).toUpperCase() === "ACH"
        ? "ACH"
        : "WIRE";
    setWire({
      ...EMPTY_WIRE_FORM,
      ...p.wire,
      category: p.category,
      entry_date: todayIso(),
      payment_date: prevMethod === "ACH" ? tomorrowIso() : todayIso(),
      invoice_date: "",
      routing_method: prevMethod,
      due_date: addOneMonth(p.last_due_date),
      amount: p.amount ?? undefined,
      currency: p.currency || "USD",
      vendor: p.vendor,
      invoice_number: "",
      comments: "",
    });
    setTitle(p.title || `Payment for ${p.vendor}`);
    if (p.department) setDepartment(p.department);
  }, []);

  // "Create next payment": once the series is loaded, fill the form from the payment it was started from
  useEffect(() => {
    if (!open || !prefill || prefillApplied.current || previousQuery.isLoading) return;
    const source = previousPayments.find((p) => p.request_id === prefill.requestId);
    if (source) {
      prefillApplied.current = true;
      applyPrevious(source);
    }
  }, [open, prefill, previousPayments, previousQuery.isLoading, applyPrevious]);

  const clearPrevious = () => {
    setSelectedPrevious(null);
    setWire({ ...EMPTY_WIRE_FORM, category, entry_date: todayIso(), payment_date: todayIso() });
    setTitle("");
    setGlCode("");
  };

  const handleFileChange = async (nextFile: File | null) => {
    setFile(nextFile);
    if (!nextFile) {
      setOcrVendorAssist(null);
      setOcrLocationAssist(null);
      return;
    }
    const isOcrSupported =
      nextFile.type === "application/pdf" ||
      nextFile.type.startsWith("image/") ||
      /\.(pdf|png|jpe?g|webp)$/i.test(nextFile.name);
    if (!isOcrSupported) return;

    setIsExtractingOcr(true);
    try {
      const formData = new FormData();
      formData.append("file", nextFile);
      const res = await apiClient.post<InvoiceOcrApiResponse>(
        "/api/purchasing/extract-vendor-invoice-date",
        formData,
        {
          actionLabel: "Extracting Invoice Details (OCR)",
          actionSubtitle: "Analyzing vendor logo, invoice #, dates, amount & account #...",
        }
      );
      const plan = buildOcrUpdatePlan(res || {});
      if (plan.hasAnyData) {
        setWire(plan.applyToWire);
        setOcrVendorAssist(plan.vendorAssist);
        setOcrLocationAssist(plan.locationAssist);
        setValidationErrors((prev) => ({
          ...prev,
          ...(res?.vendor_name ? { vendor: false } : {}),
          ...(res?.balance_due || res?.payment_amount || res?.amount ? { amount: false } : {}),
          ...(res?.exact_location_match ? { pay_from: false } : {}),
        }));
        toast.success(`OCR extracted ${plan.summaryParts.join(" • ")}`);
      } else {
        setOcrVendorAssist(null);
        setOcrLocationAssist(null);
        toast.info("No invoice details were detected in the uploaded document. Please enter them manually.");
      }
    } catch (err: any) {
      if (err?.name === "AbortError") {
        toast.info("OCR extraction cancelled.");
      } else {
        toast.warning("Could not automatically extract invoice details. Please enter them manually.");
      }
    } finally {
      setIsExtractingOcr(false);
    }
  };

  /** mode "draft": save as Draft. mode "submit": save and submit into the workflow right away. */
  const submit = async (mode: "draft" | "submit") => {
    const selectedMethod: "WIRE" | "ACH" =
      (wire.routing_method || (wire.routing_ach && !wire.routing_wire ? "ACH" : "WIRE")).toUpperCase() === "ACH"
        ? "ACH"
        : "WIRE";
    const countryLower = (wire.bank_country || "").trim().toLowerCase();
    const usesUsRouting =
      !countryLower || countryLower.includes("united states") || countryLower === "us" || countryLower === "usa";
    const errs: Record<string, boolean> = {};
    if (!wire.vendor?.trim()) errs.vendor = true;
    if (!wire.amount || Number(wire.amount) <= 0) errs.amount = true;
    if (!wire.pay_from?.trim()) errs.pay_from = true;
    if (usesUsRouting) {
      if (selectedMethod === "ACH" && !wire.routing_ach?.trim()) errs.routing_ach = true;
      if (selectedMethod === "WIRE" && !wire.routing_wire?.trim()) errs.routing_wire = true;
    }

    const inactiveRoutingKey = selectedMethod === "ACH" ? "routing_wire" : "routing_ach";
    const clearingFormatErrors = validatePopulatedClearingCodes(wire, new Set([inactiveRoutingKey]));
    Object.keys(clearingFormatErrors).forEach((k) => {
      errs[k] = true;
    });

    if (Object.keys(errs).length > 0) {
      setValidationErrors(errs);
      const formatMessages = Object.values(clearingFormatErrors);
      if (formatMessages.length > 0 && !errs.vendor && !errs.amount && !errs.pay_from) {
        toast.error(formatMessages[0]);
        return;
      }
      const missing: string[] = [];
      if (errs.vendor) missing.push("Vendor");
      if (errs.amount) missing.push("Amount");
      if (errs.pay_from) missing.push("Location");
      if (errs.routing_wire && !clearingFormatErrors.routing_wire) missing.push("Routing (Wire)");
      if (errs.routing_ach && !clearingFormatErrors.routing_ach) missing.push("Routing (ACH)");
      toast.error(
        missing.length > 0
          ? `Please fill in all required fields: ${missing.join(", ")}.`
          : formatMessages[0] || "Please fix invalid clearing code fields."
      );
      return;
    }
    if (isUrgentOverride && !urgentReason.trim()) {
      toast.error("Please provide a reason note for Urgent Account Payable.");
      return;
    }
    const effectiveTitle =
      title.trim() || `Payment for ${wire.vendor!.trim()}${wire.invoice_number ? ` - Inv #${wire.invoice_number}` : ""}`;
    const effectiveRequester = requester.trim() || user?.full_name || user?.email || "AP User";
    const effectiveDepartment = department.trim() || "Accounts Payable";

    setIsSubmitting(true);
    try {
      const payload: RequestCreateInput = {
        ...EMPTY_FORM,
        title: effectiveTitle,
        requester: effectiveRequester,
        department: effectiveDepartment,
        request_type: "ACCOUNTS_PAYABLE",
        item_mode: "SINGLE",
        amount: Number(wire.amount) || 0,
        currency: wire.currency || "USD",
        priority: isUrgentOverride ? "URGENT" : EMPTY_FORM.priority,
        gl_code: glCode.trim() || undefined,
        due_date: wire.due_date || undefined,
        wire_transfer: {
          ...wire,
          routing_method: selectedMethod,
          amount: Number(wire.amount) || 0,
          vendor: wire.vendor || effectiveTitle,
        },
        quote_data: isUrgentOverride
          ? { is_urgent_override: true, urgent_override_reason: urgentReason.trim() }
          : undefined,
      };
      const detail = await createRequest(payload);
      const id = detail.request.id;
      if (file) {
        try {
          await uploadAttachments(String(id), [file]);
        } catch (attErr) {
          console.error("Failed to upload wire attachment:", attErr);
          toast.error("Wire transfer created, but the attachment failed to upload.");
        }
      }
      if (mode === "submit" && !isUrgentOverride) {
        try {
          await transitionRequest(String(id), { action: "SUBMIT_REQUEST" });
        } catch (subErr) {
          toast.error(`Saved as a draft, but it could not be submitted: ${(subErr as Error).message || "unknown error"}`);
          onCreated?.();
          onOpenChange(false);
          return;
        }
      }
      queryClient.invalidateQueries({ queryKey: ["purchasing"] });
      queryClient.invalidateQueries({ queryKey: ["wire-previous-payments"] });
      const successMessage = isUrgentOverride
        ? `Urgent payable #${id} created and moved to Waiting Payment`
        : mode === "submit"
          ? `Wire transfer #${id} submitted`
          : `Wire transfer #${id} saved as a draft`;
      toast.success(successMessage, {
        action: { label: "View", onClick: () => navigate(`/purchasing/requests/${id}`) },
      });
      onCreated?.();
      onOpenChange(false);
    } catch (err) {
      toast.error((err as Error).message || "Failed to create the wire transfer");
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    wire, setWire, title, setTitle, requester, setRequester, department, setDepartment, glCode, setGlCode, file, setFile: handleFileChange, fileInputRef,
    category, isRecurring, previousPayments, isLoadingPrevious: previousQuery.isLoading, selectedPrevious,
    applyPrevious, clearPrevious, isSubmitting, isExtractingOcr, submit,
    canUseUrgentOverride, isUrgentOverride, setIsUrgentOverride, urgentReason, setUrgentReason,
    validationErrors, setValidationErrors, clearValidationError,
    ocrVendorAssist, selectOcrVendorMatch, dismissOcrVendorAssist,
    ocrLocationAssist, selectOcrLocationMatch, dismissOcrLocationAssist,
    createVendorModalOpen, setCreateVendorModalOpen, newVendorInitialData, handleVendorCreatedFromOcr,
  };
}
