export type Tab = "add" | "import" | "registered";
export type AddMode = "new" | "existing";
export type ImportStep = "upload" | "map" | "review" | "done";
export type RowFilter = "all" | "errors" | "ready";

export type GuestForm = {
  full_name: string;
  email: string;
  phone: string;
  organization_name: string;
  job_title: string;
};

export const initialForm: GuestForm = {
  full_name: "",
  email: "",
  phone: "",
  organization_name: "",
  job_title: "",
};

export const FORM_FIELDS: { key: keyof GuestForm; label: string; type?: string }[] = [
  { key: "full_name", label: "Full name" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "organization_name", label: "Organization" },
  { key: "job_title", label: "Job title" },
];

export const IMPORT_FIELDS = [
  { value: "full_name", label: "Full name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "organization_name", label: "Organization" },
  { value: "job_title", label: "Job title" },
  { value: "access_level", label: "Access level" },
];

export const MAX_FILE_BYTES = 10 * 1024 * 1024;
