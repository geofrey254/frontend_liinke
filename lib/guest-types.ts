export type Guest = {
  id: number;
  full_name: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  email: string | null;
  organization_name: string | null;
  job_title: string | null;
};

export type GuestInput = {
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  phone?: string | null;
  email?: string | null;
  organization_name?: string | null;
  job_title?: string | null;
};

export type AccessLevel = Record<string, unknown> & {
  id?: number;
  name?: string;
  label?: string;
};

export type EventRegistration = {
  id: number;
  event_id: number;
  guest_id: number;
  access_level_id: number | null;
  registration_number: string | null;
  registration_status: string;
  invitation_status: string;
  registered_at: string | null;
  approved_at: string | null;
  custom_field_values: Record<string, unknown> | string | null;
  created_at: string;
  updated_at: string;
};

export type CustomField = {
  id: number;
  event_id: number;
  field_key: string;
  label: string;
  field_type: string;
  required: boolean;
  options: string[] | null;
  is_active: boolean;
};

export type GuestImportBatch = {
  id: number;
  original_file_name: string;
  file_type: string;
  total_rows: number;
  valid_rows: number;
  invalid_rows: number;
  duplicate_rows: number;
  status: string;
  source_columns?: string[];
  suggested_mappings?: Record<string, string>;
  sample_rows?: Record<string, unknown>[];
};

export type ImportRow = {
  id: number;
  row_number: number;
  raw_data: string;
  normalized_data: string | null;
  matched_guest_id: number | null;
  created_event_guest_id: number | null;
  status: string;
  errors: string | null;
  warnings: string | null;
};
