import { useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  CLEARING_CODE_RULES,
  sanitizeClearingCodeInput,
  validateClearingCode,
} from "../clearingCodeValidation";

interface ClearingCodeFieldProps {
  fieldId: string;
  value: string;
  required: boolean;
  hasRequiredError: boolean;
  onChange: (nextVal: string) => void;
  onRemove?: () => void;
}

export function ClearingCodeField({
  fieldId,
  value,
  required,
  hasRequiredError,
  onChange,
  onRemove,
}: ClearingCodeFieldProps) {
  const rule = CLEARING_CODE_RULES[fieldId];
  const [rejectedNotice, setRejectedNotice] = useState<string | undefined>();

  if (!rule) return null;

  const validation = validateClearingCode(fieldId, value);
  const showError = hasRequiredError || validation.status === "error";
  const showWarning = !showError && (validation.status === "warning" || Boolean(rejectedNotice));
  const feedbackText = hasRequiredError
    ? `${rule.label} is required.`
    : validation.status === "error"
      ? validation.message
      : rejectedNotice || validation.message;

  const inputMode = rule.mode === "digits" || rule.mode === "digits_hyphen" ? "numeric" : "text";
  const borderClass = showError
    ? "border-red-500 focus-visible:ring-red-500"
    : showWarning
      ? "border-amber-400 focus-visible:ring-amber-400"
      : "";

  return (
    <div className={`space-y-1.5 ${rule.colSpan2 ? "sm:col-span-2" : ""}`}>
      <div className="flex items-center justify-between gap-1.5">
        <label className="text-xs font-semibold text-slate-700 dark:text-zinc-300 truncate">
          {rule.label}
          {required && <span className="text-red-500 font-bold ml-0.5">*</span>}
        </label>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[10px] font-medium ${
              validation.status === "valid"
                ? "text-emerald-600 dark:text-emerald-400"
                : showError
                  ? "text-red-500"
                  : showWarning
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-slate-400 dark:text-zinc-500"
            }`}
          >
            {validation.countLabel || rule.ruleBadge}
          </span>
          {validation.status === "valid" && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
          {!required && onRemove && (
            <button
              type="button"
              onClick={onRemove}
              className="text-slate-400 hover:text-red-500 transition-colors cursor-pointer"
              title="Remove field"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <Input
        value={value}
        inputMode={inputMode}
        maxLength={rule.maxLen}
        onChange={(e) => {
          const { sanitized, rejectedNotice: notice } = sanitizeClearingCodeInput(fieldId, e.target.value);
          setRejectedNotice(notice);
          onChange(sanitized);
        }}
        placeholder={rule.placeholder}
        className={`h-9 text-xs bg-slate-50/50 dark:bg-zinc-800/50 ${rule.isMono ? "font-mono" : ""} ${rule.isUpper ? "uppercase" : ""} ${borderClass}`}
      />

      {feedbackText && (
        <p
          className={`flex items-start gap-1 text-[10px] leading-tight font-medium ${
            showError ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400"
          }`}
        >
          {showError ? (
            <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
          )}
          <span>{feedbackText}</span>
        </p>
      )}
    </div>
  );
}
