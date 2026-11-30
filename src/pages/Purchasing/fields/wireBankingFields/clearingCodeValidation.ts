import type { WireTransferInput } from "@/types/purchasing";

export type ClearingCharMode = "digits" | "digits_hyphen" | "alphanumeric" | "letters";

export interface ClearingCodeRule {
  id: string;
  label: string;
  placeholder: string;
  mode: ClearingCharMode;
  exactLengths?: number[];
  minLen?: number;
  maxLen: number;
  isMono?: boolean;
  isUpper?: boolean;
  colSpan2?: boolean;
  ruleBadge: string;
  abaChecksum?: boolean;
}

export interface ClearingCodeValidationResult {
  status: "idle" | "valid" | "warning" | "error";
  message?: string;
  countLabel?: string;
}

export const CLEARING_CODE_RULES: Record<string, ClearingCodeRule> = {
  routing_wire: {
    id: "routing_wire",
    label: "Routing (Wire)",
    placeholder: "9-digit Wire Routing Number",
    mode: "digits",
    exactLengths: [9],
    maxLen: 9,
    isMono: true,
    ruleBadge: "9 digits",
    abaChecksum: true,
  },
  routing_ach: {
    id: "routing_ach",
    label: "Routing (ACH)",
    placeholder: "9-digit ACH Routing Number",
    mode: "digits",
    exactLengths: [9],
    maxLen: 9,
    isMono: true,
    ruleBadge: "9 digits",
    abaChecksum: true,
  },
  aba: {
    id: "aba",
    label: "ABA Number",
    placeholder: "9-digit ABA Routing Number",
    mode: "digits",
    exactLengths: [9],
    maxLen: 9,
    isMono: true,
    ruleBadge: "9 digits",
    abaChecksum: true,
  },
  swift_code: {
    id: "swift_code",
    label: "SWIFT / BIC Code",
    placeholder: "8 or 11 chars (e.g. BOFAUS3N)",
    mode: "alphanumeric",
    exactLengths: [8, 11],
    maxLen: 11,
    isMono: true,
    isUpper: true,
    ruleBadge: "8 or 11 chars",
  },
  iban: {
    id: "iban",
    label: "IBAN",
    placeholder: "International Bank Account Number",
    mode: "alphanumeric",
    minLen: 15,
    maxLen: 34,
    isMono: true,
    isUpper: true,
    colSpan2: true,
    ruleBadge: "15-34 chars",
  },
  sort_code: {
    id: "sort_code",
    label: "Sort Code (UK)",
    placeholder: "6 digits (e.g. 12-34-56)",
    mode: "digits_hyphen",
    exactLengths: [6],
    maxLen: 8,
    isMono: true,
    ruleBadge: "6 digits",
  },
  transit_code_ca: {
    id: "transit_code_ca",
    label: "Transit Code (Canada)",
    placeholder: "5-digit transit code",
    mode: "digits",
    exactLengths: [5],
    maxLen: 5,
    isMono: true,
    ruleBadge: "5 digits",
  },
  transit_number_ca: {
    id: "transit_number_ca",
    label: "Transit Number (Canada)",
    placeholder: "5-digit Canadian transit number",
    mode: "digits",
    exactLengths: [5],
    maxLen: 5,
    isMono: true,
    ruleBadge: "5 digits",
  },
  institution_code: {
    id: "institution_code",
    label: "Institution Code (Canada)",
    placeholder: "3-digit institution (e.g. 004)",
    mode: "digits",
    exactLengths: [3],
    maxLen: 3,
    isMono: true,
    ruleBadge: "3 digits",
  },
  branch_code: {
    id: "branch_code",
    label: "Branch Code",
    placeholder: "3-10 alphanumeric branch code",
    mode: "alphanumeric",
    minLen: 3,
    maxLen: 10,
    isMono: true,
    isUpper: true,
    ruleBadge: "3-10 chars",
  },
  bsb_australia: {
    id: "bsb_australia",
    label: "BSB (Australia)",
    placeholder: "6 digits (e.g. 123-456)",
    mode: "digits_hyphen",
    exactLengths: [6],
    maxLen: 7,
    isMono: true,
    ruleBadge: "6 digits",
  },
  clearing_code: {
    id: "clearing_code",
    label: "Clearing Code",
    placeholder: "Domestic clearing identifier (3-15 chars)",
    mode: "alphanumeric",
    minLen: 3,
    maxLen: 15,
    isMono: true,
    isUpper: true,
    ruleBadge: "3-15 chars",
  },
  bank_code: {
    id: "bank_code",
    label: "Bank Code / CNAPS",
    placeholder: "Digits only (3-12 digits; 12 for CNAPS)",
    mode: "digits",
    minLen: 3,
    maxLen: 12,
    isMono: true,
    ruleBadge: "3-12 digits",
  },
  contact_name_china: {
    id: "contact_name_china",
    label: "Contact Name (China)",
    placeholder: "Recipient contact name (letters only)",
    mode: "letters",
    minLen: 2,
    maxLen: 80,
    ruleBadge: "Letters only",
  },
};

export const EXTRA_CLEARING_FIELD_ORDER = [
  "aba",
  "swift_code",
  "iban",
  "sort_code",
  "transit_code_ca",
  "transit_number_ca",
  "institution_code",
  "branch_code",
  "bsb_australia",
  "clearing_code",
  "bank_code",
  "contact_name_china",
] as const;

function passesAbaChecksum(nineDigits: string): boolean {
  if (!/^\d{9}$/.test(nineDigits)) return false;
  const d = nineDigits.split("").map(Number);
  const sum = 3 * (d[0] + d[3] + d[6]) + 7 * (d[1] + d[4] + d[7]) + (d[2] + d[5] + d[8]);
  return sum % 10 === 0;
}

/** Sanitize user input according to the clearing code's character rule and return a rejection notice if characters were stripped. */
export function sanitizeClearingCodeInput(
  fieldId: string,
  rawValue: string
): { sanitized: string; rejectedNotice?: string } {
  const rule = CLEARING_CODE_RULES[fieldId];
  if (!rule) return { sanitized: rawValue };

  let next = rawValue;
  let rejectedNotice: string | undefined;

  if (rule.mode === "digits") {
    const cleaned = next.replace(/\D/g, "");
    if (cleaned !== next) rejectedNotice = "Digits only (0-9) — letters and symbols are not allowed.";
    next = cleaned.slice(0, rule.maxLen);
    if (cleaned.length > rule.maxLen) rejectedNotice = `Maximum ${rule.maxLen} digits allowed.`;
  } else if (rule.mode === "digits_hyphen") {
    const cleaned = next.replace(/[^\d-]/g, "");
    if (cleaned !== next) rejectedNotice = "Digits only (0-9, optional hyphens) — letters are not allowed.";
    const digitCount = cleaned.replace(/-/g, "").length;
    const expected = rule.exactLengths?.[0] ?? rule.maxLen;
    if (digitCount > expected) {
      let kept = "";
      let count = 0;
      for (const ch of cleaned) {
        if (/\d/.test(ch)) {
          if (count >= expected) continue;
          count++;
        }
        kept += ch;
      }
      next = kept;
      rejectedNotice = `Maximum ${expected} digits allowed.`;
    } else {
      next = cleaned.slice(0, rule.maxLen);
    }
  } else if (rule.mode === "alphanumeric") {
    const upper = rule.isUpper ? next.toUpperCase() : next;
    const cleaned = upper.replace(/[^A-Z0-9]/gi, "");
    if (cleaned !== upper.replace(/\s/g, "")) {
      rejectedNotice = "Letters and digits only (A-Z, 0-9) — special characters are not allowed.";
    }
    next = cleaned.slice(0, rule.maxLen);
    if (cleaned.length > rule.maxLen) rejectedNotice = `Maximum ${rule.maxLen} characters allowed.`;
  } else if (rule.mode === "letters") {
    const cleaned = next.replace(/[^\p{L}\s'.-]/gu, "");
    if (cleaned !== next) rejectedNotice = "Characters/letters only — digits and symbols are not allowed.";
    next = cleaned.slice(0, rule.maxLen);
  }

  return { sanitized: next, rejectedNotice };
}

/** Validate a clearing code value for character type, length, and format rules. */
export function validateClearingCode(fieldId: string, rawValue?: string | null): ClearingCodeValidationResult {
  const rule = CLEARING_CODE_RULES[fieldId];
  const value = (rawValue || "").trim();
  if (!rule || !value) return { status: "idle" };

  if (rule.mode === "digits") {
    if (!/^\d+$/.test(value)) {
      return { status: "error", message: `${rule.label} must contain digits only (0-9).`, countLabel: `${value.length}/${rule.maxLen}` };
    }
    if (rule.exactLengths && !rule.exactLengths.includes(value.length)) {
      const target = rule.exactLengths.join(" or ");
      return {
        status: "error",
        message: `${rule.label} must be exactly ${target} digits (currently ${value.length}).`,
        countLabel: `${value.length}/${rule.exactLengths[0]}`,
      };
    }
    if (rule.minLen && value.length < rule.minLen) {
      return {
        status: "error",
        message: `${rule.label} must be at least ${rule.minLen} digits (currently ${value.length}).`,
        countLabel: `${value.length}/${rule.minLen}-${rule.maxLen}`,
      };
    }
    if (rule.abaChecksum && !passesAbaChecksum(value)) {
      return {
        status: "warning",
        message: "Routing check digit warning — please double-check this 9-digit number.",
        countLabel: `${value.length}/9`,
      };
    }
    const labelTarget = rule.exactLengths ? String(rule.exactLengths[0]) : `${rule.minLen}-${rule.maxLen}`;
    return { status: "valid", countLabel: `${value.length}/${labelTarget}` };
  }

  if (rule.mode === "digits_hyphen") {
    if (!/^[\d-]+$/.test(value)) {
      return { status: "error", message: `${rule.label} must contain digits only (optional hyphens).` };
    }
    const digits = value.replace(/-/g, "");
    const expected = rule.exactLengths?.[0] ?? 6;
    if (digits.length !== expected) {
      return {
        status: "error",
        message: `${rule.label} must be exactly ${expected} digits (currently ${digits.length}).`,
        countLabel: `${digits.length}/${expected}`,
      };
    }
    return { status: "valid", countLabel: `${digits.length}/${expected}` };
  }

  if (rule.mode === "alphanumeric") {
    const upper = value.toUpperCase();
    if (!/^[A-Z0-9]+$/.test(upper)) {
      return { status: "error", message: `${rule.label} must contain letters and digits only (A-Z, 0-9).` };
    }
    if (fieldId === "swift_code") {
      if (![8, 11].includes(upper.length)) {
        return {
          status: "error",
          message: `SWIFT/BIC must be exactly 8 or 11 characters (currently ${upper.length}).`,
          countLabel: `${upper.length}/8 or 11`,
        };
      }
      if (!/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(upper)) {
        return {
          status: "error",
          message: "SWIFT/BIC must start with 6 letters (4 bank + 2 country), e.g. BOFAUS3N.",
          countLabel: `${upper.length}/${upper.length}`,
        };
      }
      return { status: "valid", countLabel: `${upper.length}/${upper.length}` };
    }
    if (fieldId === "iban") {
      if (upper.length < 15 || upper.length > 34) {
        return {
          status: "error",
          message: `IBAN must be 15 to 34 characters (currently ${upper.length}).`,
          countLabel: `${upper.length}/15-34`,
        };
      }
      if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(upper)) {
        return {
          status: "error",
          message: "IBAN must start with 2 country letters followed by 2 check digits (e.g. GB29...).",
          countLabel: `${upper.length}/15-34`,
        };
      }
      return { status: "valid", countLabel: `${upper.length} chars` };
    }
    if (rule.minLen && upper.length < rule.minLen) {
      return {
        status: "error",
        message: `${rule.label} must be at least ${rule.minLen} characters (currently ${upper.length}).`,
        countLabel: `${upper.length}/${rule.minLen}-${rule.maxLen}`,
      };
    }
    return { status: "valid", countLabel: `${upper.length}/${rule.maxLen}` };
  }

  if (rule.mode === "letters") {
    if (!/^[\p{L}\s'.-]+$/u.test(value)) {
      return { status: "error", message: `${rule.label} must contain letters/characters only (no digits).` };
    }
    if (rule.minLen && value.length < rule.minLen) {
      return { status: "error", message: `${rule.label} must be at least ${rule.minLen} characters.` };
    }
    return { status: "valid" };
  }

  return { status: "valid" };
}

/** Validate all populated clearing code fields on a wire form; returns `{ [fieldId]: errorMessage }` for blocking errors. */
export function validatePopulatedClearingCodes(
  form: WireTransferInput,
  skipFields: Set<string> = new Set()
): Record<string, string> {
  const errors: Record<string, string> = {};
  Object.keys(CLEARING_CODE_RULES).forEach((fieldId) => {
    if (skipFields.has(fieldId)) return;
    const val = (form as Record<string, any>)[fieldId];
    if (typeof val === "string" && val.trim()) {
      const res = validateClearingCode(fieldId, val);
      if (res.status === "error" && res.message) {
        errors[fieldId] = res.message;
      }
    }
  });
  return errors;
}
