"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  Download,
  LoaderCircle,
  Mail,
  MapPin,
  Palette,
  QrCode,
  RefreshCw,
  Save,
  Search,
  Ticket,
  WandSparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useOrganization } from "@/components/layouts/dashboard/organization-provider";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type EventItem = {
  id: number;
  name: string;
  status: string;
  start_at?: string | null;
  venue_name?: string | null;
};

type PassItem = {
  id: number;
  code: string;
  status: string;
  delivery_status?: string | null;
  guest_id: number;
  guest_name: string;
  email?: string | null;
  issued_at?: string | null;
};

type PassField = "event" | "date" | "venue" | "access" | "code";
type CustomField = { field_key: string; label: string };

type Template = {
  design: "professional" | "creative";
  orientation: "portrait" | "landscape";
  config: {
    title?: string;
    backgroundColor?: string;
    textColor?: string;
    accentColor?: string;
    visibleFields?: PassField[];
    customFieldKeys?: string[];
  };
  version: number;
  availableCustomFields?: CustomField[];
};

type Busy = "generate" | "send" | "save" | "zip" | null;
type LoadState = "loading" | "ready" | "error";
type Tab = "passes" | "design";

const FIELD_OPTIONS: { key: PassField; label: string }[] = [
  { key: "event", label: "Event name" },
  { key: "date", label: "Date and time" },
  { key: "venue", label: "Venue" },
  { key: "access", label: "Access level" },
  { key: "code", label: "Pass code" },
];

const defaultTemplate: Template = {
  design: "professional",
  orientation: "portrait",
  config: {
    backgroundColor: "#FFFFFF",
    textColor: "#172322",
    accentColor: "#0F766E",
    visibleFields: ["event", "date", "venue", "access", "code"],
    customFieldKeys: [],
  },
  version: 1,
  availableCustomFields: [],
};

const PAGE_SIZE = 50;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function errorMessage(data: unknown, fallback: string) {
  return typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
    ? data.error
    : fallback;
}

function toMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

/** The API may return a bare array or an object wrapping one. */
function asList<T>(data: unknown, key: string): T[] {
  if (Array.isArray(data)) return data as T[];
  if (typeof data === "object" && data !== null && key in data) {
    const inner = (data as Record<string, unknown>)[key];
    if (Array.isArray(inner)) return inner as T[];
  }
  return [];
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/pass-manager/${path}`, {
    cache: "no-store",
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(errorMessage(data, "Request failed."));
  return data as T;
}

function normalizeTemplate(saved: Partial<Template> | null): Template {
  return {
    ...defaultTemplate,
    ...saved,
    config: { ...defaultTemplate.config, ...saved?.config },
    availableCustomFields: saved?.availableCustomFields ?? [],
  };
}

/** <input type="color"> only accepts #rrggbb. */
function safeHex(value: string | undefined, fallback: string) {
  return value && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

/** Black or white, whichever reads better on the given background. */
function readableOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const luminance =
    (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) /
    255;
  return luminance > 0.6 ? "#0a0a0a" : "#ffffff";
}

function formatDate(value?: string | null, withTime = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(
    "en-US",
    withTime
      ? { dateStyle: "medium", timeStyle: "short" }
      : { dateStyle: "medium" },
  );
}

function humanize(value?: string | null) {
  if (!value) return "Not sent";
  const text = value.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "event"
  );
}

/* ------------------------------------------------------------------ */
/* Shared styles + small pieces                                        */
/* ------------------------------------------------------------------ */

const pillPrimary =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black";
const pillDark =
  "inline-flex cursor-pointer items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const pillOutline =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-black px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const rowButton =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-black/15 px-3 py-1 text-xs font-semibold transition hover:border-black disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
const fieldLabel = "text-sm font-semibold text-black";
const textInput =
  "h-11 w-full rounded-xl border border-black/20 bg-white px-3.5 text-sm text-black placeholder:text-black/35 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30";

function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return <LoaderCircle className={`${className} animate-spin`} aria-hidden />;
}

function StateCard({
  icon,
  title,
  body,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-black/25 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
        {icon}
      </span>
      <h3 className="mt-6 text-lg font-semibold text-black">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-black/60">{body}</p>
      {children && (
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {children}
        </div>
      )}
    </div>
  );
}

function ConfirmDialog({
  title,
  body,
  confirmLabel,
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  body: string;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onCancel]);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onCancel()}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-3xl border-2 border-black bg-white p-6 shadow-[6px_6px_0_0_#0d9488]">
        <h3 className="text-xl font-extrabold tracking-tight text-black">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-black/65">{body}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={busy}
            className={pillOutline}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={
              danger
                ? "inline-flex cursor-pointer items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                : pillPrimary
            }
          >
            {busy && <Spinner />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div>
      <p className={fieldLabel} id={`seg-${label}`}>
        {label}
      </p>
      <div
        role="radiogroup"
        aria-labelledby={`seg-${label}`}
        className="mt-2 flex w-full gap-1 rounded-full border-2 border-black bg-white p-1"
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(option.value)}
              className={`flex-1 cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                active
                  ? "bg-black text-white"
                  : "text-black/65 hover:bg-black/5"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-2xl border-2 border-black/15 p-2.5 transition hover:border-black">
      <input
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value.toUpperCase())}
        className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border-2 border-black bg-white p-0.5"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-black">{label}</span>
        <span className="block font-mono text-xs text-black/55">{value}</span>
      </span>
    </label>
  );
}

function CheckRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-black/15 px-3.5 py-2.5 text-sm font-medium text-black transition hover:border-black has-[:checked]:border-black has-[:checked]:bg-teal-50 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-600">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 shrink-0 accent-teal-600"
      />
      <span className="min-w-0 truncate">{label}</span>
    </label>
  );
}

function Badge({
  tone,
  children,
}: {
  tone: "good" | "bad" | "neutral";
  children: React.ReactNode;
}) {
  const styles = {
    good: "border-teal-600/40 bg-teal-50 text-teal-800",
    bad: "border-red-400/50 bg-red-50 text-red-700",
    neutral: "border-black/15 bg-black/[0.03] text-black/65",
  }[tone];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}
    >
      {children}
    </span>
  );
}

function deliveryTone(status?: string | null) {
  const value = (status ?? "").toLowerCase();
  if (value.includes("fail") || value.includes("bounce")) return "bad";
  if (value.includes("sent") || value.includes("deliver")) return "good";
  return "neutral";
}

/* ------------------------------------------------------------------ */
/* Pass preview                                                        */
/* ------------------------------------------------------------------ */

function PassPreview({
  template,
  event,
}: {
  template: Template;
  event: EventItem;
}) {
  const { config, orientation, design } = template;
  const background = safeHex(config.backgroundColor, "#FFFFFF");
  const text = safeHex(config.textColor, "#172322");
  const accent = safeHex(config.accentColor, "#0F766E");
  const onAccent = readableOn(accent);
  const creative = design === "creative";
  const landscape = orientation === "landscape";

  const visible = FIELD_OPTIONS.filter((option) =>
    (config.visibleFields ?? []).includes(option.key),
  );
  const customs = (template.availableCustomFields ?? []).filter((field) =>
    (config.customFieldKeys ?? []).includes(field.field_key),
  );

  const sample: Record<PassField, string> = {
    event: event.name,
    date: formatDate(event.start_at, true) ?? "To be announced",
    venue: event.venue_name || "Event venue",
    access: "General admission",
    code: "LK-EXAMPLE",
  };

  const empty = visible.length === 0 && customs.length === 0;

  return (
    <div
      className={`mx-auto w-full overflow-hidden border-2 border-black shadow-[6px_6px_0_0_#0d9488] ${
        creative ? "rounded-[28px]" : "rounded-xl"
      } ${landscape ? "max-w-[480px]" : "max-w-[300px]"}`}
      style={{ backgroundColor: background, color: text }}
    >
      <div
        className={`relative overflow-hidden p-5 ${creative ? "rounded-b-[32px] pb-7" : ""}`}
        style={{ backgroundColor: accent, color: onAccent }}
      >
        {creative && (
          <span
            aria-hidden
            className="absolute -right-8 -top-10 h-32 w-32 rounded-full opacity-15"
            style={{ backgroundColor: onAccent }}
          />
        )}
        <p className="relative text-xs font-semibold opacity-80">Guest pass</p>
        <h3 className="relative mt-1.5 break-words text-xl font-extrabold leading-tight tracking-tight">
          {config.title?.trim() || event.name}
        </h3>
      </div>

      <div
        className={`flex gap-4 p-5 ${landscape ? "items-center" : "flex-col"}`}
      >
        <div className="min-w-0 flex-1">
          <p className="text-xl font-extrabold tracking-tight">Alex Morgan</p>
          {empty ? (
            <p className="mt-4 text-xs opacity-60">
              No details selected. Only the guest name and QR code will show.
            </p>
          ) : (
            <dl className="mt-4 space-y-3 text-xs">
              {visible.map((option) => (
                <div key={option.key}>
                  <dt className="font-medium opacity-60">{option.label}</dt>
                  <dd className="mt-0.5 break-words font-semibold">
                    {sample[option.key]}
                  </dd>
                </div>
              ))}
              {customs.map((field) => (
                <div key={field.field_key}>
                  <dt className="font-medium opacity-60">{field.label}</dt>
                  <dd className="mt-0.5 font-semibold">Sample answer</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg border border-black/15 bg-white text-black">
          <QrCode size={76} aria-hidden />
        </div>
      </div>

      <div className="relative px-5 py-3 text-[11px]">
        <span
          aria-hidden
          className="absolute inset-x-0 top-0 border-t border-dashed opacity-30"
          style={{ borderColor: text }}
        />
        <span className="opacity-60">Present this pass at event entry</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function PassManager() {
  const organization = useOrganization();
  const orgSlug = organization?.organization?.slug;

  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventsState, setEventsState] = useState<LoadState>("loading");
  const [eventsError, setEventsError] = useState("");
  const [eventsReload, setEventsReload] = useState(0);
  const [eventId, setEventId] = useState("");

  const [passes, setPasses] = useState<PassItem[]>([]);
  const [passesState, setPassesState] = useState<LoadState>("loading");
  const [passesError, setPassesError] = useState("");

  const [template, setTemplate] = useState<Template>(defaultTemplate);
  const [savedTemplate, setSavedTemplate] = useState<Template>(defaultTemplate);
  const [templateState, setTemplateState] = useState<LoadState>("loading");
  const [templateError, setTemplateError] = useState("");

  const [busy, setBusy] = useState<Busy>(null);
  const [rowBusy, setRowBusy] = useState<number | null>(null);
  const [tab, setTab] = useState<Tab>("passes");
  const [search, setSearch] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [revokeTarget, setRevokeTarget] = useState<PassItem | null>(null);
  const [sendOpen, setSendOpen] = useState(false);
  const [pendingEventId, setPendingEventId] = useState<string | null>(null);

  const eventIdRef = useRef("");
  useEffect(() => {
    eventIdRef.current = eventId;
  }, [eventId]);

  const selectedEvent = events.find((event) => String(event.id) === eventId);
  const working = busy !== null;

  /* ---------------------------- Loading ---------------------------- */

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await fetch("/api/events", { cache: "no-store" });
        const data = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(errorMessage(data, "Could not load events."));
        if (!active) return;
        const list = asList<EventItem>(data, "events");
        setEvents(list);
        setEventId((current) =>
          current && list.some((event) => String(event.id) === current)
            ? current
            : list[0]
              ? String(list[0].id)
              : "",
        );
        setEventsState("ready");
      } catch (error) {
        if (!active) return;
        setEventsError(toMessage(error, "Could not load events."));
        setEventsState("error");
      }
    })();
    return () => {
      active = false;
    };
  }, [eventsReload]);

  // Both loaders ignore their result if the selected event changed
  // while the request was in flight.
  useEffect(() => {
    if (!eventId) return;
    let active = true;

    request<unknown>(`events/${eventId}/passes`)
      .then((data) => {
        if (!active) return;
        setPasses(asList<PassItem>(data, "passes"));
        setPassesState("ready");
      })
      .catch((error) => {
        if (!active) return;
        setPassesError(toMessage(error, "Could not load passes."));
        setPassesState("error");
      });

    request<Partial<Template>>(`events/${eventId}/pass-template`)
      .then((data) => {
        if (!active) return;
        const loaded = normalizeTemplate(data);
        setTemplate(loaded);
        setSavedTemplate(loaded);
        setTemplateState("ready");
      })
      .catch((error) => {
        if (!active) return;
        setTemplateError(toMessage(error, "Could not load the pass design."));
        setTemplateState("error");
      });

    return () => {
      active = false;
    };
  }, [eventId]);

  /** Re-fetch passes after an action, without flashing the loading state. */
  const refreshPasses = useCallback(async (id: string) => {
    try {
      const data = await request<unknown>(`events/${id}/passes`);
      // Ignore the response if the user switched events meanwhile.
      if (eventIdRef.current !== id) return;
      setPasses(asList<PassItem>(data, "passes"));
      setPassesState("ready");
    } catch (error) {
      toast.error(toMessage(error, "Could not refresh passes."));
    }
  }, []);

  /* ---------------------------- Derived ---------------------------- */

  const dirty = useMemo(
    () => JSON.stringify(template) !== JSON.stringify(savedTemplate),
    [template, savedTemplate],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return passes;
    return passes.filter((item) =>
      `${item.guest_name} ${item.code} ${item.email ?? ""}`
        .toLowerCase()
        .includes(query),
    );
  }, [passes, search]);

  const stats = useMemo(() => {
    const active = passes.filter((item) => item.status === "active").length;
    return { total: passes.length, active, revoked: passes.length - active };
  }, [passes]);

  const emailable = useMemo(
    () => passes.filter((item) => item.status === "active" && item.email),
    [passes],
  );

  /* ---------------------------- Actions ---------------------------- */

  /** Switch events and clear everything that belonged to the previous one. */
  function selectEvent(next: string) {
    setEventId(next);
    setPasses([]);
    setPassesState("loading");
    setTemplateState("loading");
    setSearch("");
    setVisibleCount(PAGE_SIZE);
  }

  function changeEvent(next: string) {
    if (next === eventId) return;
    if (dirty) setPendingEventId(next);
    else selectEvent(next);
  }

  function retryEvents() {
    setEventsState("loading");
    setEventsReload((n) => n + 1);
  }

  function updateConfig<K extends keyof Template["config"]>(
    key: K,
    value: Template["config"][K],
  ) {
    setTemplate((current) => ({
      ...current,
      config: { ...current.config, [key]: value },
    }));
  }

  function toggleListValue<T extends string>(
    list: T[] | undefined,
    value: T,
    on: boolean,
  ) {
    const current = list ?? [];
    return on
      ? current.includes(value)
        ? current
        : [...current, value]
      : current.filter((item) => item !== value);
  }

  async function saveTemplate() {
    if (!eventId) return;
    setBusy("save");
    try {
      const saved = await request<Partial<Template>>(
        `events/${eventId}/pass-template`,
        { method: "PUT", body: JSON.stringify(template) },
      );
      const next = normalizeTemplate(saved);
      setTemplate(next);
      setSavedTemplate(next);
      toast.success("Pass design saved");
    } catch (error) {
      toast.error(toMessage(error, "Could not save the pass design."));
    } finally {
      setBusy(null);
    }
  }

  async function generate() {
    if (!eventId) return;
    setBusy("generate");
    try {
      const result = await request<{
        generated?: number;
        already_issued?: number;
      }>(`events/${eventId}/passes/generate`, {
        method: "POST",
        body: JSON.stringify({}),
      });
      const generated = Number(result?.generated ?? 0);
      const existing = Number(result?.already_issued ?? 0);
      if (generated === 0 && existing === 0) {
        toast.info("No eligible guests yet. Register or approve guests first.");
      } else {
        toast.success(
          `${generated} ${generated === 1 ? "pass" : "passes"} generated` +
            (existing ? `, ${existing} already existed` : ""),
        );
      }
      await refreshPasses(eventId);
    } catch (error) {
      toast.error(toMessage(error, "Could not generate passes."));
    } finally {
      setBusy(null);
    }
  }

  async function sendAll() {
    if (!eventId) return;
    setBusy("send");
    try {
      const result = await request<{
        sent?: number;
        failed?: number;
        skipped?: number;
      }>(`events/${eventId}/passes/send`, { method: "POST" });
      const sent = Number(result?.sent ?? 0);
      const failed = Number(result?.failed ?? 0);
      const skipped = Number(result?.skipped ?? 0);
      const message = `${sent} emailed, ${failed} failed, ${skipped} skipped`;
      if (failed > 0) toast.warning(message);
      else toast.success(message);
      setSendOpen(false);
      await refreshPasses(eventId);
    } catch (error) {
      toast.error(toMessage(error, "Could not email passes."));
    } finally {
      setBusy(null);
    }
  }

  async function resend(item: PassItem) {
    setRowBusy(item.id);
    try {
      await request(`passes/${item.id}/resend`, { method: "POST" });
      toast.success(`Pass emailed to ${item.guest_name}`);
      await refreshPasses(eventId);
    } catch (error) {
      toast.error(toMessage(error, "Could not resend the pass."));
    } finally {
      setRowBusy(null);
    }
  }

  async function revoke() {
    if (!revokeTarget) return;
    setRowBusy(revokeTarget.id);
    try {
      await request(`passes/${revokeTarget.id}/revoke`, { method: "POST" });
      toast.success("Pass revoked");
      setRevokeTarget(null);
      await refreshPasses(eventId);
    } catch (error) {
      toast.error(toMessage(error, "Could not revoke the pass."));
    } finally {
      setRowBusy(null);
    }
  }

  async function downloadZip() {
    if (!eventId) return;
    setBusy("zip");
    try {
      const response = await fetch(
        `/api/events/${eventId}/passes/bulk-download`,
        { method: "POST" },
      );
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(errorMessage(data, "Could not create the ZIP file."));
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${slugify(selectedEvent?.name ?? `event-${eventId}`)}-passes.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Revoking straight away can cancel the download in some browsers.
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
      toast.success("Pass ZIP downloaded");
    } catch (error) {
      toast.error(toMessage(error, "Could not download passes."));
    } finally {
      setBusy(null);
    }
  }

  /* ----------------------------- Render ----------------------------- */

  const header = (
    <header className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
            Guest passes
          </h2>
          <p className="mt-2 max-w-xl text-sm text-black/60">
            Design the pass, give each guest a unique QR code, then email it or
            download the lot.
          </p>
        </div>

        {selectedEvent && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={downloadZip}
              disabled={working || stats.active === 0}
              className={pillOutline}
            >
              {busy === "zip" ? <Spinner /> : <Download className="h-4 w-4" />}
              Download ZIP
            </button>
            <button
              type="button"
              onClick={() => setSendOpen(true)}
              disabled={working || emailable.length === 0}
              className={pillOutline}
            >
              <Mail className="h-4 w-4" aria-hidden />
              Email passes
            </button>
            <button
              type="button"
              onClick={generate}
              disabled={working || passesState === "loading"}
              className={pillPrimary}
            >
              {busy === "generate" ? (
                <Spinner />
              ) : (
                <WandSparkles className="h-4 w-4" aria-hidden />
              )}
              {busy === "generate" ? "Generating…" : "Generate passes"}
            </button>
          </div>
        )}
      </div>

      {/* Event picker */}
      {eventsState === "ready" && events.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <label className="flex w-full items-center gap-2 sm:w-auto">
            <span className="text-sm font-medium text-black/60">Event</span>
            <select
              value={eventId}
              onChange={(event) => changeEvent(event.target.value)}
              className="h-10 min-w-[14rem] flex-1 cursor-pointer rounded-full border-2 border-black bg-white px-4 text-sm font-semibold text-black focus:outline-none focus:ring-2 focus:ring-teal-600/30 sm:flex-none"
            >
              {events.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name} ({humanize(event.status)})
                </option>
              ))}
            </select>
          </label>
          {selectedEvent && (
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-black/60">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays
                  className="h-3.5 w-3.5 text-teal-600"
                  aria-hidden
                />
                {formatDate(selectedEvent.start_at, true) ?? "Date to be set"}
              </span>
              {selectedEvent.venue_name && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-teal-600" aria-hidden />
                  {selectedEvent.venue_name}
                </span>
              )}
            </p>
          )}
        </div>
      )}

      {selectedEvent && passesState === "ready" && stats.total > 0 && (
        <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
          {[
            { label: "Issued", value: stats.total },
            { label: "Active", value: stats.active },
            { label: "Revoked", value: stats.revoked },
          ].map((s) => (
            <div key={s.label} className="px-5 py-3">
              <dd className="text-2xl font-semibold leading-none tabular-nums text-black">
                {s.value}
              </dd>
              <dt className="mt-1.5 text-xs text-black/60">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </header>
  );

  /* ---- Events loading / error / empty ---- */

  if (eventsState === "loading") {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <div role="status" className="flex flex-col gap-3">
          <span className="sr-only">Loading events</span>
          <div
            aria-hidden
            className="h-10 w-72 max-w-full animate-pulse rounded-full bg-black/5"
          />
          <div
            aria-hidden
            className="h-64 animate-pulse rounded-3xl border-2 border-black/10 bg-black/[0.02]"
          />
        </div>
      </div>
    );
  }

  if (eventsState === "error") {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <StateCard
          icon={<X className="h-6 w-6" aria-hidden />}
          title="We couldn't load your events"
          body={eventsError}
        >
          <button type="button" onClick={retryEvents} className={pillDark}>
            <RefreshCw className="h-4 w-4" aria-hidden />
            Try again
          </button>
        </StateCard>
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <StateCard
          icon={<Ticket className="h-6 w-6" aria-hidden />}
          title="Create an event first"
          body="Passes belong to an event. Once you have one with registered guests, you can design and issue passes here."
        >
          {orgSlug && (
            <Link href={`/${orgSlug}/events`} className={pillDark}>
              Go to events
            </Link>
          )}
        </StateCard>
      </div>
    );
  }

  /* ---- Main ---- */

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "passes",
      label: `Issued passes${passesState === "ready" ? ` (${stats.total})` : ""}`,
      icon: <Ticket className="h-4 w-4" aria-hidden />,
    },
    {
      id: "design",
      label: "Pass design",
      icon: <Palette className="h-4 w-4" aria-hidden />,
    },
  ];

  const shown = filtered.slice(0, visibleCount);
  const gridCols =
    "xl:grid-cols-[minmax(0,1.5fr)_8.5rem_minmax(0,11rem)_6rem_10rem]";

  return (
    <>
      <div className="flex flex-col gap-6">
        {header}

        {selectedEvent && (
          <>
            <div
              role="tablist"
              aria-label="Pass sections"
              className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border-2 border-black bg-white p-1"
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft")
                  return;
                setTab((current) =>
                  current === "passes" ? "design" : "passes",
                );
              }}
            >
              {tabs.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    id={`tab-${item.id}`}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`panel-${item.id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => setTab(item.id)}
                    className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                      active
                        ? "bg-black text-white"
                        : "text-black/65 hover:bg-black/5"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                    {item.id === "design" && dirty && (
                      <span
                        className="h-2 w-2 rounded-full bg-teal-500"
                        title="Unsaved changes"
                      >
                        <span className="sr-only">Unsaved changes</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ------------------------- Passes ------------------------- */}
            {tab === "passes" && (
              <section
                id="panel-passes"
                role="tabpanel"
                aria-labelledby="tab-passes"
                className="flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="relative block w-full sm:max-w-sm sm:flex-1">
                    <span className="sr-only">Search passes</span>
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
                      aria-hidden
                    />
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => {
                        setSearch(event.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      placeholder="Search guest, email or pass code"
                      className="h-10 w-full rounded-full border border-black/15 bg-white pl-10 pr-9 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                    />
                    {search && (
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-black"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </label>

                  <button
                    type="button"
                    onClick={() => void refreshPasses(eventId)}
                    disabled={passesState === "loading"}
                    className={rowButton}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden />
                    Refresh
                  </button>
                </div>

                {passesState === "loading" ? (
                  <div role="status" className="flex flex-col gap-3">
                    <span className="sr-only">Loading passes</span>
                    {[0, 1, 2, 3].map((i) => (
                      <div
                        key={i}
                        aria-hidden
                        className="flex items-center gap-4 rounded-2xl border-2 border-black/10 p-4"
                      >
                        <div className="flex-1 space-y-2.5">
                          <div className="h-4 w-44 max-w-full animate-pulse rounded bg-black/5" />
                          <div className="h-3 w-32 max-w-full animate-pulse rounded bg-black/5" />
                        </div>
                        <div className="hidden h-6 w-24 animate-pulse rounded-full bg-black/5 md:block" />
                      </div>
                    ))}
                  </div>
                ) : passesState === "error" ? (
                  <StateCard
                    icon={<X className="h-6 w-6" aria-hidden />}
                    title="We couldn't load passes"
                    body={passesError}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setPassesState("loading");
                        void refreshPasses(eventId);
                      }}
                      className={pillDark}
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden />
                      Try again
                    </button>
                  </StateCard>
                ) : passes.length === 0 ? (
                  <StateCard
                    icon={<Ticket className="h-6 w-6" aria-hidden />}
                    title="No passes yet"
                    body="Registered, confirmed and approved guests get a unique QR pass when you generate. Set the design first if you want it branded."
                  >
                    <button
                      type="button"
                      onClick={generate}
                      disabled={working}
                      className={pillDark}
                    >
                      {busy === "generate" ? (
                        <Spinner />
                      ) : (
                        <WandSparkles className="h-4 w-4" aria-hidden />
                      )}
                      Generate passes
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("design")}
                      className={pillOutline}
                    >
                      Edit design
                    </button>
                  </StateCard>
                ) : filtered.length === 0 ? (
                  <StateCard
                    icon={<Search className="h-6 w-6" aria-hidden />}
                    title="No matching passes"
                    body={`Nothing matches "${search.trim()}". Check the spelling or try an email or pass code.`}
                  >
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className={pillOutline}
                    >
                      Clear search
                    </button>
                  </StateCard>
                ) : (
                  <div className="overflow-hidden rounded-3xl border-2 border-black bg-white">
                    <div
                      aria-hidden
                      className={`hidden gap-4 border-b-2 border-black bg-black px-5 py-3 text-xs font-semibold text-white/70 xl:grid ${gridCols}`}
                    >
                      <span>Guest</span>
                      <span>Pass code</span>
                      <span>Status</span>
                      <span>Issued</span>
                      <span className="text-right">Actions</span>
                    </div>

                    <ul className="divide-y divide-black/10">
                      {shown.map((item) => {
                        const active = item.status === "active";
                        const issued = formatDate(item.issued_at);
                        return (
                          <li
                            key={item.id}
                            className={`grid items-center gap-x-4 gap-y-2.5 px-5 py-4 transition hover:bg-teal-50/50 ${gridCols}`}
                          >
                            <div
                              className={`min-w-0 ${active ? "" : "opacity-60"}`}
                            >
                              <p className="truncate font-semibold text-black">
                                {item.guest_name}
                              </p>
                              <p className="truncate text-sm text-black/55">
                                {item.email ?? "No email address"}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 xl:contents">
                              <span className="font-mono text-xs text-black/70">
                                {item.code}
                              </span>
                              <span className="flex flex-wrap items-center gap-1.5">
                                <Badge tone={active ? "good" : "bad"}>
                                  {humanize(item.status)}
                                </Badge>
                                {active && (
                                  <Badge
                                    tone={deliveryTone(item.delivery_status)}
                                  >
                                    {humanize(item.delivery_status)}
                                  </Badge>
                                )}
                              </span>
                              <span className="text-xs text-black/55">
                                {issued ?? "Unknown date"}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 xl:justify-end">
                              {active && item.email && (
                                <button
                                  type="button"
                                  onClick={() => void resend(item)}
                                  disabled={rowBusy === item.id || working}
                                  aria-label={`Resend pass to ${item.guest_name}`}
                                  className={`${rowButton} text-teal-700`}
                                >
                                  {rowBusy === item.id ? (
                                    <Spinner className="h-3.5 w-3.5" />
                                  ) : (
                                    <Mail className="h-3.5 w-3.5" aria-hidden />
                                  )}
                                  Resend
                                </button>
                              )}
                              {active && (
                                <button
                                  type="button"
                                  onClick={() => setRevokeTarget(item)}
                                  disabled={rowBusy === item.id || working}
                                  aria-label={`Revoke pass for ${item.guest_name}`}
                                  className={`${rowButton} text-red-700 hover:border-red-600 hover:bg-red-50`}
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>

                    {filtered.length > shown.length && (
                      <div className="flex justify-center border-t border-black/10 p-4">
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleCount((count) => count + PAGE_SIZE)
                          }
                          className={pillOutline}
                        >
                          Show{" "}
                          {Math.min(PAGE_SIZE, filtered.length - shown.length)}{" "}
                          more
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* ------------------------- Design ------------------------- */}
            {tab === "design" && (
              <section
                id="panel-design"
                role="tabpanel"
                aria-labelledby="tab-design"
                className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.8fr)]"
              >
                {templateState === "loading" ? (
                  <div
                    role="status"
                    className="h-96 animate-pulse rounded-3xl border-2 border-black/10 bg-black/[0.02] xl:col-span-2"
                  >
                    <span className="sr-only">Loading pass design</span>
                  </div>
                ) : templateState === "error" ? (
                  <div className="xl:col-span-2">
                    <StateCard
                      icon={<X className="h-6 w-6" aria-hidden />}
                      title="We couldn't load the pass design"
                      body={templateError}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const id = eventId;
                          setTemplateState("loading");
                          request<Partial<Template>>(
                            `events/${id}/pass-template`,
                          )
                            .then((data) => {
                              const loaded = normalizeTemplate(data);
                              setTemplate(loaded);
                              setSavedTemplate(loaded);
                              setTemplateState("ready");
                            })
                            .catch((error) => {
                              setTemplateError(
                                toMessage(
                                  error,
                                  "Could not load the pass design.",
                                ),
                              );
                              setTemplateState("error");
                            });
                        }}
                        className={pillDark}
                      >
                        <RefreshCw className="h-4 w-4" aria-hidden />
                        Try again
                      </button>
                    </StateCard>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-6 rounded-3xl border-2 border-black bg-white p-5 md:p-6">
                      <div>
                        <h3 className="text-xl font-extrabold tracking-tight text-black">
                          Pass design
                        </h3>
                        <p className="mt-1 text-sm text-black/60">
                          This is the default look for {selectedEvent.name}.
                          Passes already issued keep their QR codes when you
                          change it.
                        </p>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <Segmented
                          label="Style"
                          value={template.design}
                          options={[
                            { value: "professional", label: "Professional" },
                            { value: "creative", label: "Creative" },
                          ]}
                          onChange={(design) =>
                            setTemplate((current) => ({ ...current, design }))
                          }
                        />
                        <Segmented
                          label="Orientation"
                          value={template.orientation}
                          options={[
                            { value: "portrait", label: "Portrait" },
                            { value: "landscape", label: "Landscape" },
                          ]}
                          onChange={(orientation) =>
                            setTemplate((current) => ({
                              ...current,
                              orientation,
                            }))
                          }
                        />
                      </div>

                      <label className="block">
                        <span className={fieldLabel}>Pass heading</span>
                        <input
                          value={template.config.title ?? ""}
                          onChange={(event) =>
                            updateConfig("title", event.target.value)
                          }
                          maxLength={100}
                          placeholder={selectedEvent.name}
                          className={`${textInput} mt-2`}
                        />
                        <span className="mt-1.5 block text-xs text-black/55">
                          Leave empty to use the event name.
                        </span>
                      </label>

                      <div>
                        <p className={fieldLabel}>Colors</p>
                        <div className="mt-2 grid gap-3 sm:grid-cols-3">
                          <ColorField
                            label="Background"
                            value={safeHex(
                              template.config.backgroundColor,
                              "#FFFFFF",
                            )}
                            onChange={(v) => updateConfig("backgroundColor", v)}
                          />
                          <ColorField
                            label="Text"
                            value={safeHex(
                              template.config.textColor,
                              "#172322",
                            )}
                            onChange={(v) => updateConfig("textColor", v)}
                          />
                          <ColorField
                            label="Accent"
                            value={safeHex(
                              template.config.accentColor,
                              "#0F766E",
                            )}
                            onChange={(v) => updateConfig("accentColor", v)}
                          />
                        </div>
                      </div>

                      <fieldset>
                        <legend className={fieldLabel}>
                          Details shown on the pass
                        </legend>
                        <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                          {FIELD_OPTIONS.map((option) => (
                            <CheckRow
                              key={option.key}
                              label={option.label}
                              checked={(
                                template.config.visibleFields ?? []
                              ).includes(option.key)}
                              onChange={(on) =>
                                updateConfig(
                                  "visibleFields",
                                  toggleListValue(
                                    template.config.visibleFields,
                                    option.key,
                                    on,
                                  ),
                                )
                              }
                            />
                          ))}
                        </div>
                      </fieldset>

                      {!!template.availableCustomFields?.length && (
                        <fieldset>
                          <legend className={fieldLabel}>
                            Registration questions to show
                          </legend>
                          <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                            {template.availableCustomFields.map((field) => (
                              <CheckRow
                                key={field.field_key}
                                label={field.label}
                                checked={(
                                  template.config.customFieldKeys ?? []
                                ).includes(field.field_key)}
                                onChange={(on) =>
                                  updateConfig(
                                    "customFieldKeys",
                                    toggleListValue(
                                      template.config.customFieldKeys,
                                      field.field_key,
                                      on,
                                    ),
                                  )
                                }
                              />
                            ))}
                          </div>
                        </fieldset>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-black/10 pt-5">
                        <p
                          className={`text-sm ${dirty ? "font-medium text-black" : "text-black/50"}`}
                          aria-live="polite"
                        >
                          {dirty
                            ? "You have unsaved changes."
                            : "All changes saved."}
                        </p>
                        <div className="flex gap-2">
                          {dirty && (
                            <button
                              type="button"
                              onClick={() => setTemplate(savedTemplate)}
                              disabled={busy === "save"}
                              className={pillOutline}
                            >
                              Discard
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={saveTemplate}
                            disabled={!dirty || working}
                            className={pillDark}
                          >
                            {busy === "save" ? (
                              <Spinner />
                            ) : (
                              <Save className="h-4 w-4" aria-hidden />
                            )}
                            Save design
                          </button>
                        </div>
                      </div>
                    </div>

                    <aside
                      aria-label="Pass preview"
                      className="flex flex-col gap-4 xl:sticky xl:top-24 xl:self-start"
                    >
                      <div>
                        <h3 className="text-xl font-extrabold tracking-tight text-black">
                          Preview
                        </h3>
                        <p className="mt-1 text-sm text-black/60">
                          A sample guest. Each real pass gets its own QR code.
                        </p>
                      </div>
                      <PassPreview template={template} event={selectedEvent} />
                    </aside>
                  </>
                )}
              </section>
            )}
          </>
        )}
      </div>

      {sendOpen && (
        <ConfirmDialog
          title={`Email passes to ${emailable.length} ${emailable.length === 1 ? "guest" : "guests"}?`}
          body="Each guest with an active pass and an email address gets a private download link. Revoked passes and guests without an email are skipped."
          confirmLabel="Send emails"
          busy={busy === "send"}
          onConfirm={() => void sendAll()}
          onCancel={() => setSendOpen(false)}
        />
      )}

      {revokeTarget && (
        <ConfirmDialog
          danger
          title={`Revoke the pass for ${revokeTarget.guest_name}?`}
          body="Their QR code and download link stop working straight away. You can't undo this."
          confirmLabel="Revoke pass"
          busy={rowBusy === revokeTarget.id}
          onConfirm={() => void revoke()}
          onCancel={() => setRevokeTarget(null)}
        />
      )}

      {pendingEventId && (
        <ConfirmDialog
          title="Discard unsaved design changes?"
          body="You've edited the pass design for this event but haven't saved. Switching events will lose those changes."
          confirmLabel="Discard and switch"
          danger
          onConfirm={() => {
            selectEvent(pendingEventId);
            setPendingEventId(null);
          }}
          onCancel={() => setPendingEventId(null)}
        />
      )}
    </>
  );
}
