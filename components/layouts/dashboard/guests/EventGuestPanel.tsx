"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type {
  AccessLevel,
  CustomField,
  EventRegistration,
  Guest,
  ImportRow,
} from "@/lib/guest-types";

type Props = { eventId: number; eventName: string; onClose: () => void };
type GuestForm = {
  full_name: string;
  email: string;
  phone: string;
  organization_name: string;
  job_title: string;
};

const initialForm: GuestForm = {
  full_name: "",
  email: "",
  phone: "",
  organization_name: "",
  job_title: "",
};

function message(data: unknown, fallback: string) {
  if (typeof data !== "object" || data === null) return fallback;
  if ("error" in data && typeof data.error === "string") return data.error;
  if ("details" in data && Array.isArray(data.details)) {
    const details = data.details
      .map((detail) => {
        if (typeof detail !== "object" || detail === null) return null;
        const location =
          "loc" in detail && Array.isArray(detail.loc)
            ? detail.loc.join(".")
            : "field";
        const reason =
          "msg" in detail && typeof detail.msg === "string"
            ? detail.msg
            : "is invalid";
        return `${location}: ${reason}`;
      })
      .filter((detail): detail is string => Boolean(detail));
    if (details.length > 0) return details.join("; ");
  }
  return fallback;
}

function importRowSummary(row: ImportRow, accessLevels: AccessLevel[]) {
  if (!row.normalized_data) return null;
  try {
    const normalized = JSON.parse(row.normalized_data) as {
      full_name?: string;
      access_level_id?: number;
    };
    const level = accessLevels.find(
      (item) => Number(item.id) === normalized.access_level_id,
    );
    return [normalized.full_name, level?.name].filter(Boolean).join(" · ");
  } catch {
    return null;
  }
}

export default function EventGuestPanel({
  eventId,
  eventName,
  onClose,
}: Props) {
  const [accessLevels, setAccessLevels] = useState<AccessLevel[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [registrationGuests, setRegistrationGuests] = useState<
    Record<number, Guest>
  >({});
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [guestSearch, setGuestSearch] = useState("");
  const [guests, setGuests] = useState<Guest[]>([]);
  const [form, setForm] = useState(initialForm);
  const [accessLevelId, setAccessLevelId] = useState("");
  const [customValues, setCustomValues] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [batchId, setBatchId] = useState<number | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [defaultImportAccessLevelId, setDefaultImportAccessLevelId] =
    useState("");
  const [registrationAccessDrafts, setRegistrationAccessDrafts] = useState<
    Record<number, string>
  >({});
  const [updatingRegistrationId, setUpdatingRegistrationId] = useState<
    number | null
  >(null);

  const loadEventData = useCallback(async () => {
    setLoading(true);
    try {
      const [levelsResponse, fieldsResponse, registrationsResponse] =
        await Promise.all([
          fetch(`/api/events/${eventId}/access-levels`),
          fetch(`/api/events/${eventId}/custom-fields`),
          fetch(`/api/events/${eventId}/guest-registrations`),
        ]);
      const [levels, fields, eventRegistrations] = await Promise.all([
        levelsResponse.json(),
        fieldsResponse.json(),
        registrationsResponse.json(),
      ]);
      if (
        !levelsResponse.ok ||
        !fieldsResponse.ok ||
        !registrationsResponse.ok
      ) {
        throw new Error(
          message(
            !levelsResponse.ok
              ? levels
              : !fieldsResponse.ok
                ? fields
                : eventRegistrations,
            "Unable to load event guest data.",
          ),
        );
      }
      setAccessLevels(Array.isArray(levels) ? levels : []);
      setCustomFields(Array.isArray(fields) ? fields : []);
      const nextRegistrations = Array.isArray(eventRegistrations)
        ? eventRegistrations
        : (eventRegistrations?.registrations ?? []);
      setRegistrations(nextRegistrations);
      setRegistrationAccessDrafts(
        Object.fromEntries(
          nextRegistrations.map((registration: EventRegistration) => [
            registration.id,
            registration.access_level_id == null
              ? ""
              : String(registration.access_level_id),
          ]),
        ),
      );
      const guestResults = await Promise.all(
        nextRegistrations.map(async (registration: EventRegistration) => {
          const response = await fetch(`/api/guests/${registration.guest_id}`);
          const guest = await response.json().catch(() => null);
          return response.ok && guest
            ? ([registration.guest_id, guest] as const)
            : null;
        }),
      );
      setRegistrationGuests(
        Object.fromEntries(
          guestResults.filter(
            (result): result is readonly [number, Guest] => result !== null,
          ),
        ),
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load event guest data.",
      );
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadEventData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadEventData]);

  async function searchGuests(value: string) {
    setGuestSearch(value);
    if (!value.trim()) {
      setGuests([]);
      return;
    }
    const response = await fetch(
      `/api/guests?search=${encodeURIComponent(value)}&limit=10&offset=0`,
    );
    const data = await response.json().catch(() => null);
    if (response.ok)
      setGuests(Array.isArray(data) ? data : (data?.guests ?? []));
  }

  async function register(existing: boolean) {
    if (existing && !selectedGuest) {
      toast.error("Select an existing guest.");
      return;
    }
    if (!existing && !form.full_name.trim()) {
      toast.error("Full name is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = existing
        ? {
            guest_id: selectedGuest?.id,
            access_level_id: accessLevelId ? Number(accessLevelId) : null,
            custom_field_values: customValues,
            registration_status: "registered",
          }
        : {
            ...form,
            event_id: eventId,
            access_level_id: accessLevelId ? Number(accessLevelId) : null,
            custom_field_values: customValues,
            registration_status: "registered",
          };
      const response = await fetch(
        existing
          ? `/api/events/${eventId}/guest-registrations/existing`
          : `/api/events/${eventId}/guest-registrations`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(message(data, "Unable to register guest."));
      toast.success("Guest registered for the event.");
      setSelectedGuest(null);
      setGuestSearch("");
      setForm(initialForm);
      setCustomValues({});
      await loadEventData();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to register guest.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function updateRegistrationAccess(registration: EventRegistration) {
    setUpdatingRegistrationId(registration.id);
    try {
      const selected = registrationAccessDrafts[registration.id] ?? "";
      const response = await fetch(
        `/api/events/${eventId}/guest-registrations/${registration.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            access_level_id: selected ? Number(selected) : null,
          }),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(
          message(data, "Unable to update this guest's access level."),
        );
      toast.success("Guest access level updated.");
      await loadEventData();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update access level.",
      );
    } finally {
      setUpdatingRegistrationId(null);
    }
  }

  async function upload(file: File) {
    if (!/\.(csv|xlsx|xlsm)$/i.test(file.name)) {
      toast.error("Choose a CSV, XLSX, or XLSM file.");
      return;
    }
    const body = new FormData();
    body.append("file", file);
    setImporting(true);
    try {
      const response = await fetch(`/api/guest-imports?event_id=${eventId}`, {
        method: "POST",
        body,
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(message(data, "Unable to upload import."));
      setBatchId(data.id);
      setRows([]);
      setDefaultImportAccessLevelId("");
      const suggested = data.suggested_mappings ?? {};
      setMapping(
        Object.fromEntries(
          (data.source_columns ?? Object.keys(suggested)).map(
            (column: string) => [column, suggested[column] ?? ""],
          ),
        ),
      );
      toast.success("File uploaded. Review the suggested mapping.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to upload import.",
      );
    } finally {
      setImporting(false);
    }
  }

  async function submitMapping() {
    if (!batchId) return;
    const selectedMappings = Object.fromEntries(
      Object.entries(mapping).filter(([, field]) => field.trim()),
    );
    if (Object.keys(selectedMappings).length === 0) {
      toast.error(
        "Map at least one spreadsheet column before previewing the import.",
      );
      return;
    }
    const response = await fetch(`/api/guest-imports/${batchId}/mapping`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mappings: selectedMappings,
        default_access_level_id: defaultImportAccessLevelId
          ? Number(defaultImportAccessLevelId)
          : null,
      }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      toast.error(message(data, "Unable to submit mapping."));
      return;
    }
    const rowsResponse = await fetch(`/api/guest-imports/${batchId}/rows`);
    const rowsData = await rowsResponse.json().catch(() => null);
    if (!rowsResponse.ok) {
      toast.error(message(rowsData, "Unable to preview import rows."));
      return;
    }
    setRows(Array.isArray(rowsData) ? rowsData : (rowsData?.rows ?? []));
    toast.success("Mapping accepted. Review the rows before committing.");
  }

  async function commitImport() {
    if (!batchId) return;
    const response = await fetch(`/api/guest-imports/${batchId}/commit`, {
      method: "POST",
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      toast.error(message(data, "Unable to commit import."));
      return;
    }
    toast.success(
      `Import completed with status: ${data.status ?? "completed"}.`,
    );
    setBatchId(null);
    setRows([]);
    await loadEventData();
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4">
      <div className="mx-auto max-w-5xl rounded-[24px] bg-white p-6 shadow-xl md:p-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
              Event guests
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">{eventName}</h2>
          </div>
          <button onClick={onClose} aria-label="Close">
            <X />
          </button>
        </div>
        {loading ? (
          <div className="flex justify-center py-16 text-sm text-black/50">
            <LoaderCircle className="mr-2 animate-spin" /> Loading event data...
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_1fr]">
            <section className="space-y-5">
              <h3 className="font-bold">Register a guest</h3>
              <div className="flex gap-2 border-b border-black/10 pb-3 text-sm">
                <span className="font-semibold text-teal-700">New guest</span>
                <span className="text-black/35">
                  or search below to use an existing profile
                </span>
              </div>
              <label className="block text-sm font-medium">
                Existing guest
                <Input
                  className="mt-1"
                  placeholder="Search name or email"
                  value={guestSearch}
                  onChange={(e) => void searchGuests(e.target.value)}
                />
              </label>
              {guests.length > 0 && (
                <div className="divide-y rounded-xl border border-black/10">
                  {guests.map((guest) => (
                    <button
                      type="button"
                      className="block w-full px-3 py-2 text-left text-sm hover:bg-black/5"
                      key={guest.id}
                      onClick={() => {
                        setSelectedGuest(guest);
                        setGuestSearch(guest.full_name);
                        setGuests([]);
                      }}
                    >
                      {guest.full_name}{" "}
                      <span className="text-black/45">{guest.email}</span>
                    </button>
                  ))}
                </div>
              )}
              {selectedGuest ? (
                <p className="rounded-lg bg-teal-50 p-2 text-sm text-teal-800">
                  Selected: {selectedGuest.full_name}
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {(
                    [
                      "full_name",
                      "email",
                      "phone",
                      "organization_name",
                      "job_title",
                    ] as const
                  ).map((key) => (
                    <label className="text-sm font-medium" key={key}>
                      {key.replace("_", " ")}
                      <Input
                        className="mt-1"
                        value={form[key]}
                        onChange={(e) =>
                          setForm((current) => ({
                            ...current,
                            [key]: e.target.value,
                          }))
                        }
                      />
                    </label>
                  ))}
                </div>
              )}
              <label className="block text-sm font-medium">
                Access level
                <select
                  className="mt-1 h-9 w-full rounded-lg border border-black/15 bg-white px-2 text-sm"
                  value={accessLevelId}
                  onChange={(e) => setAccessLevelId(e.target.value)}
                >
                  <option value="">No access level</option>
                  {accessLevels
                    .filter((level) => level.is_active !== false)
                    .map((level, index) => (
                      <option
                        key={String(level.id ?? index)}
                        value={level.id == null ? "" : String(level.id)}
                      >
                        {String(
                          level.name ??
                            level.label ??
                            `Access level ${index + 1}`,
                        )}
                      </option>
                    ))}
                </select>
              </label>
              {accessLevels.length === 0 && (
                <p className="text-xs text-black/45">
                  No access levels are configured for this event.
                </p>
              )}
              {customFields
                .filter((field) => field.is_active)
                .map((field) => (
                  <label className="block text-sm font-medium" key={field.id}>
                    {field.label}
                    {field.required ? " *" : ""}
                    <Input
                      className="mt-1"
                      value={String(customValues[field.field_key] ?? "")}
                      onChange={(e) =>
                        setCustomValues((current) => ({
                          ...current,
                          [field.field_key]: e.target.value,
                        }))
                      }
                    />
                  </label>
                ))}
              <Button
                disabled={saving}
                onClick={() => void register(Boolean(selectedGuest))}
              >
                {saving && <LoaderCircle className="animate-spin" />}{" "}
                {selectedGuest
                  ? "Register existing guest"
                  : "Register new guest"}
              </Button>
              <div className="rounded-xl border border-dashed border-black/20 p-4">
                <h4 className="font-semibold">Spreadsheet import</h4>
                <p className="mt-1 text-xs text-black/50">
                  CSV, XLSX, or XLSM up to 10 MB. Imports are reviewed before
                  commit.
                </p>
                <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-black/15 px-3 py-2 text-sm font-semibold">
                  <Upload className="h-4 w-4" />{" "}
                  {importing ? "Uploading..." : "Choose file"}
                  <input
                    className="hidden"
                    type="file"
                    accept=".csv,.xlsx,.xlsm"
                    disabled={importing}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void upload(file);
                    }}
                  />
                </label>
              </div>
              {batchId && (
                <div className="space-y-3 rounded-xl bg-black/[.03] p-4">
                  <h4 className="font-semibold">Import mapping</h4>
                  {Object.keys(mapping).map((column) => (
                    <label className="block text-xs font-medium" key={column}>
                      {column}
                      <select
                        className="mt-1 h-8 w-full rounded border border-black/15 bg-white px-2"
                        value={mapping[column]}
                        onChange={(e) =>
                          setMapping((current) => ({
                            ...current,
                            [column]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Ignore</option>
                        {[
                          "full_name",
                          "email",
                          "phone",
                          "organization_name",
                          "job_title",
                          "access_level",
                        ].map((field) => (
                          <option key={field} value={field}>
                            {field.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <label className="block text-xs font-medium">
                    Default access level{" "}
                    <span className="font-normal text-black/45">
                      (used when the spreadsheet has no access level value)
                    </span>
                    <select
                      className="mt-1 h-8 w-full rounded border border-black/15 bg-white px-2"
                      value={defaultImportAccessLevelId}
                      onChange={(e) =>
                        setDefaultImportAccessLevelId(e.target.value)
                      }
                    >
                      <option value="">No default selected</option>
                      {accessLevels
                        .filter((level) => level.is_active !== false)
                        .map((level) => (
                          <option
                            key={String(level.id)}
                            value={String(level.id)}
                          >
                            {String(
                              level.name ??
                                level.label ??
                                `Access level ${level.id}`,
                            )}{" "}
                            ({String(level.code ?? "")})
                          </option>
                        ))}
                    </select>
                  </label>
                  <Button onClick={() => void submitMapping()}>
                    Preview rows
                  </Button>
                  {rows.length > 0 && (
                    <>
                      <p className="text-sm font-semibold">
                        {rows.length} rows ready for review
                      </p>
                      <div className="max-h-32 overflow-auto text-xs">
                        {rows.map((row) => (
                          <p className="py-1" key={row.id}>
                            Row {row.row_number}:{" "}
                            {importRowSummary(row, accessLevels) && (
                              <span className="mr-2">
                                {importRowSummary(row, accessLevels)} —
                              </span>
                            )}
                            <span
                              className={
                                row.errors ? "text-red-600" : "text-green-700"
                              }
                            >
                              {row.errors ?? row.status}
                            </span>
                          </p>
                        ))}
                      </div>
                      <Button onClick={() => void commitImport()}>
                        Commit import
                      </Button>
                    </>
                  )}
                </div>
              )}
            </section>
            <section>
              <h3 className="font-bold">
                Registered guests ({registrations.length})
              </h3>
              {registrations.length === 0 ? (
                <p className="mt-4 text-sm text-black/50">
                  No registrations yet.
                </p>
              ) : (
                <div className="mt-3 divide-y divide-black/10 rounded-xl border border-black/10">
                  {registrations.map((registration) => {
                    const guest = registrationGuests[registration.guest_id];
                    const currentLevel = accessLevels.find(
                      (level) =>
                        Number(level.id) === registration.access_level_id,
                    );
                    return (
                      <div
                        className="space-y-2 p-3 text-sm"
                        key={registration.id}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold">
                              {guest?.full_name ??
                                `Guest #${registration.guest_id}`}
                            </p>
                            <p className="mt-1 text-black/50">
                              {guest?.email ??
                                guest?.phone ??
                                "No contact details"}{" "}
                              ·{" "}
                              {registration.registration_number ??
                                "No registration number"}
                            </p>
                          </div>
                          <span className="rounded-full bg-black/5 px-2 py-1 text-xs capitalize">
                            {registration.registration_status.replaceAll(
                              "_",
                              " ",
                            )}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="min-w-0 flex-1 text-xs font-medium">
                            Access level
                            <select
                              className="mt-1 h-9 w-full rounded-lg border border-black/15 bg-white px-2 text-sm"
                              value={
                                registrationAccessDrafts[registration.id] ?? ""
                              }
                              onChange={(e) =>
                                setRegistrationAccessDrafts((current) => ({
                                  ...current,
                                  [registration.id]: e.target.value,
                                }))
                              }
                            >
                              <option value="">No access level</option>
                              {accessLevels
                                .filter((level) => level.is_active !== false)
                                .map((level) => (
                                  <option
                                    key={String(level.id)}
                                    value={String(level.id)}
                                  >
                                    {String(
                                      level.name ??
                                        level.label ??
                                        `Access level ${level.id}`,
                                    )}
                                  </option>
                                ))}
                            </select>
                          </label>
                          <Button
                            size="sm"
                            className="mt-4"
                            disabled={
                              updatingRegistrationId === registration.id ||
                              (registrationAccessDrafts[registration.id] ??
                                "") ===
                                (registration.access_level_id == null
                                  ? ""
                                  : String(registration.access_level_id))
                            }
                            onClick={() =>
                              void updateRegistrationAccess(registration)
                            }
                          >
                            {updatingRegistrationId === registration.id ? (
                              <LoaderCircle className="animate-spin" />
                            ) : (
                              "Save access"
                            )}
                          </Button>
                        </div>
                        {currentLevel && (
                          <p className="text-xs text-black/45">
                            Current access: {currentLevel.name} ·{" "}
                            {String(currentLevel.code ?? "")}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
