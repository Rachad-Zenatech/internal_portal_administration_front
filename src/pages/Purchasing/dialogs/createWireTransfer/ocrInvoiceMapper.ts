import type { WireTransferInput } from "@/types/purchasing";
import type { OcrVendorAssistState, OcrVendorCandidate } from "../../fields/OcrVendorMatchPanel";
import type { OcrLocationAssistState, OcrLocationCandidate } from "../../fields/OcrLocationMatchPanel";
import { DEFAULT_LOCATIONS } from "../../fields/locationRegionConstants";
import { computeDueDateFromTerms } from "../../utils/invoiceDateTerms";

export interface InvoiceOcrApiResponse {
  invoice_date?: string | null;
  due_date?: string | null;
  due_date_formatted?: string | null;
  payment_terms?: string | null;
  invoice_number?: string | null;
  balance_due?: number | null;
  payment_amount?: number | null;
  amount?: number | null;
  currency?: string | null;
  customer_account_number?: string | null;
  account_number?: string | null;
  vendor_name?: string | null;
  vendor_address?: string | null;
  vendor_email?: string | null;
  vendor_phone?: string | null;
  vendor_region?: string | null;
  bill_to_location?: string | null;
  category?: string | null;
  description?: string | null;
  exact_vendor_match?: OcrVendorCandidate | null;
  vendor_matches?: OcrVendorCandidate[];
  vendor_in_list?: boolean;
  exact_location_match?: OcrLocationCandidate | null;
  location_matches?: OcrLocationCandidate[];
  location_in_list?: boolean;
}

/** Local fallback fuzzy location candidates if backend did not supply location_matches. */
function buildFallbackLocationMatches(billTo?: string | null): OcrLocationCandidate[] {
  const raw = (billTo || "").trim().toLowerCase();
  if (!raw) return [];
  const collapsedRaw = raw.replace(/[^a-z0-9]/g, "");
  const tokens = raw
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 3 && !["inc", "llc", "ltd", "corp", "suite", "ste", "blvd", "ave", "road", "usa"].includes(t));
  if (!tokens.length) return [];

  const scored: OcrLocationCandidate[] = [];
  for (const loc of DEFAULT_LOCATIONS) {
    const locLow = loc.toLowerCase();
    const locBase = locLow.replace(/\([^)]*\)/g, "").replace(/[^a-z0-9]/g, "");
    let score = 0;
    if (locBase.length >= 5 && collapsedRaw.includes(locBase)) {
      score = 0.82;
    } else {
      const hits = tokens.filter((tok) => locLow.includes(tok)).length;
      if (hits > 0) score = Math.min(0.85, 0.45 + (hits / tokens.length) * 0.4);
    }
    if (score >= 0.5) scored.push({ id: null, name: loc, score: Math.round(score * 100) / 100 });
  }
  return scored.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 6);
}

/** Merge a selected existing vendor candidate into the payable wire form without clobbering invoice-specific fields. */
export function applyVendorCandidateToWire(prev: WireTransferInput, cand: OcrVendorCandidate): WireTransferInput {
  const nextTerms = cand.payment_terms || prev.pay_date;
  const computedDue = computeDueDateFromTerms(prev.invoice_date || prev.payment_date, nextTerms);
  const updated: WireTransferInput = {
    ...prev,
    vendor: cand.display_name || prev.vendor,
    vendor_address: cand.bill_address || prev.vendor_address,
    vendor_email: cand.email || prev.vendor_email,
    pay_date: nextTerms,
    due_date: prev.due_date || computedDue || prev.due_date,
  };
  const bd = cand.banking_details || {};
  Object.keys(bd).forEach((k) => {
    if (
      !["category", "payment_type", "entered_by", "entered_by_user_id", "invoice_date", "payment_date", "due_date", "customer_account_number"].includes(k) &&
      bd[k] !== undefined &&
      bd[k] !== null &&
      String(bd[k]).trim() !== ""
    ) {
      (updated as Record<string, any>)[k] = bd[k];
    }
  });
  return updated;
}

/** Map full OCR response into a WireTransferInput updater, vendor/location assist state, and summary toast parts. */
export function buildOcrUpdatePlan(res: InvoiceOcrApiResponse): {
  applyToWire: (prev: WireTransferInput) => WireTransferInput;
  vendorAssist: OcrVendorAssistState | null;
  locationAssist: OcrLocationAssistState | null;
  summaryParts: string[];
  hasAnyData: boolean;
} {
  const extractedInvoiceDate = res?.invoice_date || null;
  const extractedDueDate = res?.due_date || null;
  const extractedTerms = (res?.payment_terms || "").trim() || null;
  const rawAmount = res?.balance_due ?? res?.payment_amount ?? res?.amount ?? null;
  const extractedAmount =
    typeof rawAmount === "number" && Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : null;
  const extractedCurrency = (res?.currency || "").trim().toUpperCase() || null;
  const extractedInvoiceNumber = (res?.invoice_number || "").trim().replace(/[^a-zA-Z0-9\-_]/g, "") || null;
  const extractedAccount = (res?.customer_account_number || res?.account_number || "").trim() || null;
  const extractedVendor = (res?.vendor_name || "").trim() || null;
  const extractedBillTo = (res?.bill_to_location || "").trim() || null;
  const extractedDescription = (res?.description || "").trim() || null;

  const vendorMatches = (Array.isArray(res?.vendor_matches) ? res.vendor_matches : []).filter(
    (m) => typeof m?.score === "number" && m.score >= 0.9
  );
  const exactVendorMatch =
    res?.exact_vendor_match && (res.exact_vendor_match.score ?? 1) >= 0.9 ? res.exact_vendor_match : null;

  let vendorAssist: OcrVendorAssistState | null = null;
  if (extractedVendor) {
    if (exactVendorMatch && vendorMatches.length === 1) {
      vendorAssist = null;
    } else if (vendorMatches.length > 0) {
      vendorAssist = {
        mode: "similar_matches",
        extractedVendorName: extractedVendor,
        extractedEmail: res?.vendor_email,
        extractedPhone: res?.vendor_phone,
        extractedAddress: res?.vendor_address,
        extractedTerms,
        matches: vendorMatches,
      };
    } else {
      vendorAssist = {
        mode: "not_found",
        extractedVendorName: extractedVendor,
        extractedEmail: res?.vendor_email,
        extractedPhone: res?.vendor_phone,
        extractedAddress: res?.vendor_address,
        extractedTerms,
        matches: [],
      };
    }
  }

  const locationMatches = Array.isArray(res?.location_matches)
    ? res.location_matches
    : buildFallbackLocationMatches(extractedBillTo);
  const exactLocationMatch = res?.exact_location_match || null;
  const hasExactSingleLocation = Boolean(exactLocationMatch && locationMatches.length <= 1);
  const locationAssist: OcrLocationAssistState | null =
    extractedBillTo && !hasExactSingleLocation
      ? { extractedLocation: extractedBillTo, matches: locationMatches }
      : null;

  const summaryParts: string[] = [];
  if (extractedVendor) summaryParts.push(`Vendor: ${exactVendorMatch?.display_name || extractedVendor}`);
  if (exactLocationMatch?.name) summaryParts.push(`Location: ${exactLocationMatch.name}`);
  if (extractedInvoiceNumber) summaryParts.push(`Inv #: ${extractedInvoiceNumber}`);
  if (extractedInvoiceDate) summaryParts.push(`Invoice Date: ${res?.due_date_formatted || extractedInvoiceDate}`);
  if (extractedAmount !== null) {
    summaryParts.push(
      `Amount: ${extractedAmount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}${extractedCurrency ? ` ${extractedCurrency}` : ""}`
    );
  }
  if (extractedAccount) summaryParts.push(`Acct/Cust #: ${extractedAccount}`);

  const hasAnyData = Boolean(
    extractedVendor ||
      extractedBillTo ||
      extractedInvoiceDate ||
      extractedAmount !== null ||
      extractedInvoiceNumber ||
      extractedAccount
  );

  const applyToWire = (prev: WireTransferInput): WireTransferInput => {
    const nextTerms = extractedTerms || "";
    const computedDue = extractedInvoiceDate ? computeDueDateFromTerms(extractedInvoiceDate, nextTerms || prev.pay_date) : null;
    const nextCurrency = extractedCurrency || prev.currency || "USD";
    const nextConversion =
      nextCurrency === "USD"
        ? "1.0"
        : prev.currency?.toUpperCase() === nextCurrency
          ? prev.conversion_rate
          : "";

    let next: WireTransferInput = {
      ...prev,
      invoice_date: extractedInvoiceDate ?? prev.invoice_date ?? "",
      due_date: extractedDueDate || computedDue || extractedInvoiceDate || prev.due_date || "",
      pay_date: extractedTerms ?? (extractedInvoiceDate ? "" : prev.pay_date),
      amount: extractedAmount !== null ? extractedAmount : prev.amount,
      currency: nextCurrency,
      conversion_rate: nextConversion,
      invoice_number: extractedInvoiceNumber ?? "",
      customer_account_number: extractedAccount ?? "",
      vendor_address: res?.vendor_address || "",
      vendor_email: res?.vendor_email || "",
      region: res?.vendor_region || "",
      comments: extractedDescription ?? "",
      ...(res?.category && ["Rent", "Note", "Others"].includes(res.category) ? { category: res.category } : {}),
      pay_from: hasExactSingleLocation && exactLocationMatch ? exactLocationMatch.name : extractedBillTo ? "" : prev.pay_from,
    };

    if (exactVendorMatch && vendorMatches.length === 1) {
      next = applyVendorCandidateToWire(next, exactVendorMatch);
    } else if (extractedVendor) {
      next.vendor = extractedVendor;
    }
    return next;
  };

  return { applyToWire, vendorAssist, locationAssist, summaryParts, hasAnyData };
}
