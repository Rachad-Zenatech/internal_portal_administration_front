import { useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { WireTransferInput } from "@/types/purchasing";
import { sanitizeClearingCodeInput, validateClearingCode } from "../clearingCodeValidation";

const toLocalIso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const todayIso = () => toLocalIso(new Date());

const tomorrowIso = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return toLocalIso(d);
};

interface RoutingOptionCardProps {
  id: string;
  fieldId: "routing_wire" | "routing_ach";
  label: string;
  paymentHint: string;
  placeholder: string;
  value: string;
  selected: boolean;
  hasRequiredError: boolean;
  onSelect: () => void;
  onChange: (val: string) => void;
}

function RoutingOptionCard({
  id,
  fieldId,
  label,
  paymentHint,
  placeholder,
  value,
  selected,
  hasRequiredError,
  onSelect,
  onChange,
}: RoutingOptionCardProps) {
  const [rejectedNotice, setRejectedNotice] = useState<string | undefined>();
  const validation = selected ? validateClearingCode(fieldId, value) : { status: "idle" as const };
  const showError = selected && (hasRequiredError || validation.status === "error");
  const showWarning = selected && !showError && (validation.status === "warning" || Boolean(rejectedNotice));
  const feedbackText = !selected
    ? undefined
    : hasRequiredError
      ? `${label} is required (9 digits).`
      : validation.status === "error"
        ? validation.message
        : rejectedNotice || validation.message;

  const cardTone = selected
    ? showError
      ? "border-red-500 bg-red-50/30 dark:bg-red-950/20 ring-1 ring-red-500/30"
      : showWarning
        ? "border-amber-400 bg-amber-50/30 dark:bg-amber-950/20 ring-1 ring-amber-400/30"
        : "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/25 ring-1 ring-indigo-500/25"
    : "border-slate-200 dark:border-zinc-800 bg-slate-50/40 dark:bg-zinc-900/40 opacity-75 hover:opacity-100";

  return (
    <div onClick={onSelect} className={`rounded-lg border p-3 space-y-2 transition-all cursor-pointer ${cardTone}`}>
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-zinc-200 cursor-pointer">
          <input
            id={id}
            type="radio"
            name="wire_routing_method"
            checked={selected}
            onChange={onSelect}
            className="h-3.5 w-3.5 accent-indigo-600 cursor-pointer"
          />
          <span>
            {label}
            {selected && <span className="text-red-500 font-bold ml-0.5">*</span>}
          </span>
        </label>
        <div className="flex items-center gap-1.5">
          {selected && validation.countLabel && (
            <span className={`text-[10px] font-semibold ${showError ? "text-red-500" : validation.status === "valid" ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600"}`}>
              {validation.countLabel}
            </span>
          )}
          {selected && validation.status === "valid" && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
          <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400">{paymentHint}</span>
        </div>
      </div>

      <Input
        value={value}
        disabled={!selected}
        inputMode="numeric"
        maxLength={9}
        onClick={(e) => {
          e.stopPropagation();
          if (!selected) onSelect();
        }}
        onChange={(e) => {
          const { sanitized, rejectedNotice: notice } = sanitizeClearingCodeInput(fieldId, e.target.value);
          setRejectedNotice(notice);
          onChange(sanitized);
        }}
        placeholder={placeholder}
        className={`h-9 text-xs font-mono bg-white dark:bg-zinc-900/80 ${!selected ? "opacity-60 cursor-pointer" : ""} ${
          showError ? "border-red-500 focus-visible:ring-red-500" : showWarning ? "border-amber-400 focus-visible:ring-amber-400" : ""
        }`}
      />

      {feedbackText && (
        <p className={`flex items-start gap-1 text-[10px] leading-tight font-medium ${showError ? "text-red-600 dark:text-red-400" : "text-amber-600 dark:text-amber-400"}`}>
          {showError ? <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" /> : <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />}
          <span>{feedbackText}</span>
        </p>
      )}
    </div>
  );
}

interface RoutingRadioState {
  form: WireTransferInput;
  setForm: React.Dispatch<React.SetStateAction<WireTransferInput>>;
  validationErrors: Record<string, boolean>;
  setValidationErrors?: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}

/** Radio-selected Routing (Wire) vs Routing (ACH) control with dynamic default Payment Date and digit validation. */
export function RoutingMethodRadioField({ s }: { s: RoutingRadioState }) {
  const { form, setForm, validationErrors, setValidationErrors } = s;

  const selectedMethod: "WIRE" | "ACH" =
    (form.routing_method || (form.routing_ach && !form.routing_wire ? "ACH" : "WIRE")).toUpperCase() === "ACH"
      ? "ACH"
      : "WIRE";

  const handleSelectMethod = (method: "WIRE" | "ACH") => {
    setForm((prev) => ({
      ...prev,
      routing_method: method,
      payment_date: method === "ACH" ? tomorrowIso() : todayIso(),
    }));
    setValidationErrors?.((prev) => ({
      ...prev,
      routing_wire: method === "WIRE" ? prev.routing_wire : false,
      routing_ach: method === "ACH" ? prev.routing_ach : false,
    }));
  };

  return (
    <div className="sm:col-span-2 md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <RoutingOptionCard
        id="routing_method_wire"
        fieldId="routing_wire"
        label="Routing (Wire)"
        paymentHint="Today · 9 digits"
        placeholder="9-digit Wire Routing Number"
        value={form.routing_wire || ""}
        selected={selectedMethod === "WIRE"}
        hasRequiredError={!!validationErrors.routing_wire}
        onSelect={() => handleSelectMethod("WIRE")}
        onChange={(val) => {
          setForm((prev) => ({ ...prev, routing_method: "WIRE", routing_wire: val }));
          setValidationErrors?.((prev) => ({ ...prev, routing_wire: false }));
        }}
      />
      <RoutingOptionCard
        id="routing_method_ach"
        fieldId="routing_ach"
        label="Routing (ACH)"
        paymentHint="Next Day · 9 digits"
        placeholder="9-digit ACH Routing Number"
        value={form.routing_ach || ""}
        selected={selectedMethod === "ACH"}
        hasRequiredError={!!validationErrors.routing_ach}
        onSelect={() => handleSelectMethod("ACH")}
        onChange={(val) => {
          setForm((prev) => ({ ...prev, routing_method: "ACH", routing_ach: val }));
          setValidationErrors?.((prev) => ({ ...prev, routing_ach: false }));
        }}
      />
    </div>
  );
}
