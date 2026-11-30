export interface BankingDetails {
  bank_country?: string;
  bank_name?: string;
  bank_account_number?: string;
  routing_wire?: string;
  routing_ach?: string;
  swift_code?: string;
  bic?: string;
  iban?: string;
  sort_code?: string;
  transit_code_ca?: string;
  institution_code?: string;
  branch_code?: string;
  bsb_australia?: string;
  bank_code?: string;
  clearing_code?: string;
  aba?: string;
  tax_id?: string;
  region?: string;
  contact_name_china?: string;
  vendor_address?: string;
  vendor_email?: string;
  bank_address?: string;
  [key: string]: any;
}

export interface BusinessContactReference {
  id: number;
  source_company: string;
  contact_type: string;
  display_name: string;
  normalized_name?: string | null;
  compact_name?: string | null;
  phone_numbers?: string | null;
  email?: string | null;
  full_name?: string | null;
  bill_address?: string | null;
  ship_address?: string | null;
  account_number: string;
  account_name: string;
  account_type: string;
  payment_terms?: string | null;
  is_active: boolean;
  banking_details?: BankingDetails | null;
  source?: "APPLICATION" | "QUICKBOOKS" | string | null;
  quickbooks_vendor_id?: string | null;
  quickbooks_created_at?: string | null;
  new_until?: string | null;
  is_new?: boolean;
  quickbooks_sync_status?: "SYNCED" | "PENDING_SYNC" | "SYNC_FAILED" | string | null;
  quickbooks_sync_error?: string | null;
  quickbooks_synced_at?: string | null;
  verification_status?: "PENDING_VERIFICATION" | "VERIFIED" | string | null;
  is_pending_verification?: boolean;
  verified_at?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface BusinessContactCreateRequest {
  account_side?: "ar" | "ap";
  contact_type?: string;
  display_name: string;
  source_company?: string;
  phone_numbers?: string | null;
  email?: string | null;
  full_name?: string | null;
  bill_address?: string | null;
  ship_address?: string | null;
  account_number?: string;
  account_name?: string;
  account_type?: string;
  payment_terms?: string | null;
  is_active?: boolean;
  banking_details?: Record<string, any> | null;
}

export interface BusinessContactUpdateRequest {
  contact_type?: string;
  display_name?: string;
  source_company?: string;
  phone_numbers?: string | null;
  email?: string | null;
  full_name?: string | null;
  bill_address?: string | null;
  ship_address?: string | null;
  account_number?: string;
  account_name?: string;
  account_type?: string;
  payment_terms?: string | null;
  is_active?: boolean;
  banking_details?: Record<string, any> | null;
}

export interface BusinessContactDeleteResult {
  deleted: boolean;
  id: number;
}

export interface BusinessContactBatchDeleteResult {
  deleted_count: number;
  ids: number[];
}

export interface BusinessContactReferenceList {
  items: BusinessContactReference[];
  total: number;
  active_count: number;
  ar_count: number;
  ap_count: number;
  limit: number;
  offset: number;
  search?: string | null;
}

export interface BusinessContactSyncResult {
  synced: number;
  status: string;
  total_received?: number;
  error?: string;
}

export interface QuickBooksVendorSyncResult {
  status: string;
  realm_id?: string;
  total_qb_vendors: number;
  created_from_qb: number;
  updated_from_qb: number;
  synced: number;
  pushed_to_qb: number;
  push_failed: number;
  errors?: string[];
}
