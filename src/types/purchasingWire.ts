export type WireTransferInput = {
  entered_by?: string | null;
  entered_by_user_id?: string | null;
  entry_date?: string | null;
  due_date?: string | null;
  payment_date?: string | null;
  invoice_date?: string | null;
  vendor?: string | null;
  is_new_vendor?: boolean;
  pay_date?: string | null;
  amount?: number | null;
  currency?: string | null;
  conversion_rate?: string | null;
  pay_from?: string | null;
  invoice_number?: string | null;
  customer_account_number?: string | null;
  routing_method?: "WIRE" | "ACH" | string | null;
  po_number?: string | null;
  comments?: string | null;
  vendor_address?: string | null;
  bank_address?: string | null;
  vendor_email?: string | null;
  bank_name?: string | null;
  tax_id?: string | null;
  bank_country?: string | null;
  routing_wire?: string | null;
  routing_ach?: string | null;
  bank_account_number?: string | null;
  swift_code?: string | null;
  sort_code?: string | null;
  transit_code_ca?: string | null;
  transit_number_ca?: string | null;
  institution_code?: string | null;
  branch_code?: string | null;
  bsb_australia?: string | null;
  clearing_code?: string | null;
  bank_code?: string | null;
  iban?: string | null;
  bic?: string | null;
  transit?: string | null;
  aba?: string | null;
  region?: string | null;
  contact_name_china?: string | null;
  category?: "Rent" | "Note" | "Others" | string | null;
  payment_type?: "Rent" | "Note" | "Others" | string | null;
};

/** Rent / Note wire payments: where this payment sits in its series, e.g. "3rd payment since Jan, 2026". */
export type WirePaymentSeries = {
  sequence: number;
  since: string | null;
  label: string;
  payments_count?: number;
};

export type WireTransfer = WireTransferInput & {
  id: number;
  request_id: number;
  created_at?: string;
  updated_at?: string;
  payment_series?: WirePaymentSeries | null;
};

/** One payment of a Rent/Note wire series (each payment is its own request). */
export type WireSeriesPayment = {
  sequence: number;
  request_id: number;
  title: string | null;
  status: string;
  amount: number | null;
  /** how much has been recorded as paid so far (less than amount for a part-paid wire) */
  paid_amount: number;
  currency: string;
  due_date: string | null;
  payment_date: string | null;
  completed_at: string | null;
  invoice_number: string | null;
  entered_by: string | null;
  is_current: boolean;
};

export type WireSeriesPayments = {
  series: {
    vendor: string;
    category: string;
    since: string | null;
    payments_count: number;
    current_sequence: number;
    label: string | null;
    /** completed payments added up per currency */
    paid_to_date: Record<string, number>;
  } | null;
  payments: WireSeriesPayment[];
};

/** Latest payment of a Rent/Note series, used to pre-fill the next payment. */
export type PreviousWirePayment = {
  request_id: number;
  title: string | null;
  department: string | null;
  vendor: string;
  category: "Rent" | "Note" | string;
  amount: number | null;
  currency: string;
  last_due_date: string | null;
  payments_count: number;
  since: string | null;
  next_sequence: number;
  next_label: string;
  wire: WireTransferInput;
};
