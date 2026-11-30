import type { WireBankingFieldsState } from "../hooks/useWireBankingFields";
import { EXTRA_CLEARING_FIELD_ORDER } from "../clearingCodeValidation";
import { RoutingMethodRadioField } from "./RoutingMethodRadioField";
import { ClearingCodeField } from "./ClearingCodeField";

export function RoutingWire({ s }: { s: WireBankingFieldsState }) {
  const { validationErrors, setValidationErrors, form, setForm, removeClearingField, requiredFieldKeys, visibleClearingFields } = s;
  const showWireOrAch = visibleClearingFields.includes("routing_wire") || visibleClearingFields.includes("routing_ach");
  const visibleExtraFields = EXTRA_CLEARING_FIELD_ORDER.filter((id) => visibleClearingFields.includes(id));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
      {showWireOrAch && <RoutingMethodRadioField s={s} />}

      {visibleExtraFields.map((fieldId) => (
        <ClearingCodeField
          key={fieldId}
          fieldId={fieldId}
          value={String((form as Record<string, any>)[fieldId] || "")}
          required={requiredFieldKeys.has(fieldId)}
          hasRequiredError={Boolean(validationErrors[fieldId])}
          onChange={(nextVal) => {
            setForm((prev) => ({ ...prev, [fieldId]: nextVal }));
            setValidationErrors?.((prev) => ({ ...prev, [fieldId]: false }));
          }}
          onRemove={() => removeClearingField(fieldId)}
        />
      ))}
    </div>
  );
}
