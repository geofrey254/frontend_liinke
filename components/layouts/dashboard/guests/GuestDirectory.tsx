"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  FilePenLine,
  LoaderCircle,
  Mail,
  Phone,
  Plus,
  Search,
  Upload,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { Guest, GuestInput } from "@/lib/guest-types";
import type { Event } from "@/lib/schemas/event-schema";
import EventGuestPanel from "./EventGuestPanel";

const PAGE_SIZE = 50;

const emptyGuest: GuestInput = {
  full_name: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  organization_name: "",
  job_title: "",
};

type EventRef = { id: number; name: string };

function errorMessage(data: unknown, fallback: string) {
  return typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
    ? data.error
    : fallback;
}

const displayName = (g: Guest) =>
  g.full_name?.trim() || g.email || "Unnamed guest";

function initials(g: Guest) {
  const parts = displayName(g)
    .split(/[\s@.]+/)
    .filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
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
const inputClass =
  "h-11 w-full rounded-xl border border-black/20 bg-white px-3.5 text-sm text-black placeholder:text-black/35 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30";

function ModalOverlay({
  onClose,
  label,
  children,
}: {
  onClose: () => void;
  label: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
    >
      {children}
    </div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close"
      className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/15 text-black/60 transition hover:border-black hover:bg-black hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
    >
      <X className="h-4 w-4" />
    </button>
  );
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
      {children && <div className="mt-6 flex gap-2">{children}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Guest form (now in a modal)                                         */
/* ------------------------------------------------------------------ */

const FORM_SECTIONS: {
  title: string;
  fields: [keyof GuestInput, string][];
}[] = [
  {
    title: "Who they are",
    fields: [
      ["full_name", "Full name"],
      ["first_name", "First name"],
      ["last_name", "Last name"],
    ],
  },
  {
    title: "How to reach them",
    fields: [
      ["email", "Email"],
      ["phone", "Phone"],
    ],
  },
  {
    title: "Where they work",
    fields: [
      ["organization_name", "Organization / company"],
      ["job_title", "Job title"],
    ],
  },
];

function GuestForm({
  guest,
  onSaved,
  onCancel,
}: {
  guest?: Guest;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<GuestInput>(
    guest
      ? {
          full_name: guest.full_name,
          first_name: guest.first_name,
          last_name: guest.last_name,
          email: guest.email,
          phone: guest.phone,
          organization_name: guest.organization_name,
          job_title: guest.job_title,
        }
      : emptyGuest,
  );
  const [saving, setSaving] = useState(false);

  const update = (key: keyof GuestInput, value: string) =>
    setValues((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!values.full_name?.trim() && !values.email?.trim()) {
      toast.error("Add a full name or email address.");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch(
        guest ? `/api/guests/${guest.id}` : "/api/guests",
        {
          method: guest ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            Object.fromEntries(
              Object.entries(values).map(([key, value]) => [
                key,
                value?.trim() || null,
              ]),
            ),
          ),
        },
      );
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(errorMessage(data, "Unable to save guest."));
      toast.success(guest ? "Guest updated." : "Guest created.");
      onSaved();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to save guest.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-6">
      {FORM_SECTIONS.map((section) => (
        <fieldset key={section.title}>
          <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-black/50">
            {section.title}
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {section.fields.map(([key, label]) => (
              <label
                key={key}
                className={`space-y-1.5 text-sm font-medium text-black ${
                  key === "full_name" ? "sm:col-span-2" : ""
                }`}
              >
                {label}
                <input
                  className={inputClass}
                  type={key === "email" ? "email" : "text"}
                  value={values[key] ?? ""}
                  onChange={(event) => update(key, event.target.value)}
                  required={key === "full_name"}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="flex justify-end gap-2 border-t-2 border-black pt-5">
        <button type="button" onClick={onCancel} className={pillOutline}>
          Cancel
        </button>
        <button type="submit" disabled={saving} className={pillPrimary}>
          {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {guest ? "Save changes" : "Create guest"}
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Directory                                                           */
/* ------------------------------------------------------------------ */

export default function GuestDirectory() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState("");
  const [offset, setOffset] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Guest | null>(null);
  const [creating, setCreating] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [eventPickerOpen, setEventPickerOpen] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [guestEvent, setGuestEvent] = useState<Event | null>(null);
  const [eventFilter, setEventFilter] = useState("");
  const [guestEvents, setGuestEvents] = useState<Record<number, EventRef[]>>(
    {},
  );
  const [loadingGuestEvents, setLoadingGuestEvents] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(offset),
      });
      if (search.trim()) query.set("search", search.trim());
      const response = await fetch(`/api/guests?${query}`, {
        cache: "no-store",
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(errorMessage(data, "Unable to load guests."));
      setGuests(Array.isArray(data) ? data : (data?.guests ?? []));
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load guests.",
      );
    } finally {
      setLoading(false);
    }
  }, [offset, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 250);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    let active = true;
    async function loadGuestEvents() {
      setLoadingGuestEvents(true);
      try {
        const response = await fetch("/api/events", { cache: "no-store" });
        const data = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(errorMessage(data, "Unable to load events."));
        const availableEvents: Event[] = (
          Array.isArray(data) ? data : (data?.events ?? [])
        ).filter(
          (event: Event) =>
            event.status !== "cancelled" && event.status !== "archived",
        );
        const registrations = await Promise.all(
          availableEvents.map(async (event) => {
            const registrationsResponse = await fetch(
              `/api/events/${event.id}/guest-registrations`,
            );
            const registrationsData = await registrationsResponse
              .json()
              .catch(() => null);
            if (!registrationsResponse.ok) {
              throw new Error(
                errorMessage(
                  registrationsData,
                  `Unable to load guests for ${event.name}.`,
                ),
              );
            }
            return {
              event,
              registrations: Array.isArray(registrationsData)
                ? registrationsData
                : (registrationsData?.registrations ?? []),
            };
          }),
        );
        if (!active) return;
        const byGuest: Record<number, EventRef[]> = {};
        for (const {
          event,
          registrations: eventRegistrations,
        } of registrations) {
          for (const registration of eventRegistrations) {
            if (typeof registration.guest_id !== "number") continue;
            byGuest[registration.guest_id] = [
              ...(byGuest[registration.guest_id] ?? []),
              { id: event.id, name: event.name },
            ];
          }
        }
        setEvents(availableEvents);
        setGuestEvents(byGuest);
      } catch (loadError) {
        if (active)
          toast.error(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load guest events.",
          );
      } finally {
        if (active) setLoadingGuestEvents(false);
      }
    }
    void loadGuestEvents();
    return () => {
      active = false;
    };
  }, []);

  async function chooseImportEvent() {
    setEventPickerOpen(true);
    if (events.length > 0) return;

    setLoadingEvents(true);
    try {
      const response = await fetch("/api/events", { cache: "no-store" });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(errorMessage(data, "Unable to load events."));
      }
      setEvents(
        (Array.isArray(data) ? data : (data?.events ?? [])).filter(
          (event: Event) =>
            event.status !== "cancelled" && event.status !== "archived",
        ),
      );
    } catch (loadError) {
      setEventPickerOpen(false);
      toast.error(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load events.",
      );
    } finally {
      setLoadingEvents(false);
    }
  }

  const closeForm = useCallback(() => {
    setCreating(false);
    setEditing(null);
  }, []);
  const closePicker = useCallback(() => setEventPickerOpen(false), []);

  const visibleGuests = useMemo(
    () =>
      guests.filter(
        (guest) =>
          !eventFilter ||
          (guestEvents[guest.id] ?? []).some(
            (e) => String(e.id) === eventFilter,
          ),
      ),
    [guests, guestEvents, eventFilter],
  );

  const registeredCount = visibleGuests.filter(
    (g) => (guestEvents[g.id] ?? []).length > 0,
  ).length;

  const filterEventName = events.find(
    (e) => String(e.id) === eventFilter,
  )?.name;
  const isSearching = search.trim().length > 0;

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
                Guest directory
              </h2>
              <p className="mt-2 text-sm text-black/60">
                Create, search, and update reusable guest profiles.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void chooseImportEvent()}
                disabled={loadingEvents || loadingGuestEvents}
                className={pillOutline}
              >
                {loadingEvents || loadingGuestEvents ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Import for event
              </button>
              <button
                type="button"
                onClick={() => setCreating(true)}
                className={pillPrimary}
              >
                <Plus className="h-4 w-4" />
                Add guest
              </button>
            </div>
          </div>

          {!loading && !error && guests.length > 0 && (
            <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
              {[
                { label: "Showing", value: visibleGuests.length },
                {
                  label: "Registered",
                  value: loadingGuestEvents ? "…" : registeredCount,
                },
                {
                  label: "Not registered",
                  value: loadingGuestEvents
                    ? "…"
                    : visibleGuests.length - registeredCount,
                },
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

        {/* Search + event filter */}
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative block w-full sm:max-w-sm sm:flex-1">
            <span className="sr-only">Search guests</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
              aria-hidden
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setOffset(0);
                setSearch(event.target.value);
              }}
              placeholder="Search name, email, or phone"
              className="h-10 w-full rounded-full border border-black/15 bg-white pl-10 pr-9 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setOffset(0);
                  setSearch("");
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-black"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          <label className="flex w-full items-center gap-2 sm:w-auto">
            <span className="text-sm font-medium text-black/60">Event</span>
            <select
              className={`h-10 min-w-[11rem] flex-1 cursor-pointer rounded-full border-2 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-teal-600/30 sm:flex-none ${
                eventFilter
                  ? "border-black bg-black text-black"
                  : "border-black/15 text-black"
              }`}
              value={eventFilter}
              onChange={(event) => {
                setOffset(0);
                setEventFilter(event.target.value);
              }}
            >
              <option value="">All events</option>
              {events.map((event) => (
                <option key={event.id} value={String(event.id)}>
                  {event.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* List */}
        {loading ? (
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">Loading guests</span>
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                aria-hidden
                className="flex items-center gap-4 rounded-2xl border-2 border-black/10 p-4"
              >
                <div className="h-12 w-12 shrink-0 animate-pulse rounded-full bg-black/5" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-44 max-w-full animate-pulse rounded bg-black/5" />
                  <div className="h-3 w-32 max-w-full animate-pulse rounded bg-black/5" />
                </div>
                <div className="hidden h-6 w-28 animate-pulse rounded-full bg-black/5 md:block" />
              </div>
            ))}
          </div>
        ) : error ? (
          <StateCard
            icon={<X className="h-6 w-6" aria-hidden />}
            title="We couldn't load your guests"
            body={error}
          >
            <button
              type="button"
              onClick={() => void load()}
              className={pillDark}
            >
              Try again
            </button>
          </StateCard>
        ) : visibleGuests.length === 0 ? (
          <StateCard
            icon={
              isSearching || eventFilter ? (
                <Search className="h-6 w-6" aria-hidden />
              ) : (
                <Users className="h-6 w-6" aria-hidden />
              )
            }
            title={
              eventFilter
                ? "Nobody here yet"
                : isSearching
                  ? "No matching guests"
                  : "Your guest list is empty"
            }
            body={
              eventFilter
                ? `No guests on this page are registered for ${filterEventName ?? "that event"}.`
                : isSearching
                  ? `Nothing matches "${search.trim()}". Check the spelling or try an email or phone number.`
                  : "Add guests one by one, or import a list for an event."
            }
          >
            {eventFilter || isSearching ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setEventFilter("");
                  setOffset(0);
                }}
                className={pillOutline}
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCreating(true)}
                className={pillDark}
              >
                <Plus className="h-4 w-4" />
                Add guest
              </button>
            )}
          </StateCard>
        ) : (
          <ul className="flex flex-col gap-3">
            {visibleGuests.map((guest) => {
              const regs = guestEvents[guest.id] ?? [];
              const subtitle = [guest.job_title, guest.organization_name]
                .filter(Boolean)
                .join(" · ");
              return (
                <li
                  key={guest.id}
                  className="group grid items-center gap-4 rounded-2xl border-2 border-black/15 bg-white p-4 transition hover:-translate-y-0.5 hover:border-black hover:shadow-[4px_4px_0_0_#0d9488] md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.1fr)_minmax(0,1fr)_auto]"
                >
                  {/* Identity */}
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      aria-hidden
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-black text-sm font-bold text-white ${
                        guest.id % 2 === 0 ? "bg-black" : "bg-teal-600"
                      }`}
                    >
                      {initials(guest)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-black">
                        {displayName(guest)}
                      </p>
                      <p
                        className={`truncate text-sm ${
                          subtitle ? "text-black/55" : "text-black/30"
                        }`}
                      >
                        {subtitle || "No organization"}
                      </p>
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="min-w-0 space-y-1 text-sm">
                    <p className="flex items-center gap-2 text-black/70">
                      <Mail
                        className="h-3.5 w-3.5 shrink-0 text-black/35"
                        aria-hidden
                      />
                      <span className="truncate">{guest.email ?? "—"}</span>
                    </p>
                    <p className="flex items-center gap-2 text-black/70">
                      <Phone
                        className="h-3.5 w-3.5 shrink-0 text-black/35"
                        aria-hidden
                      />
                      <span className="truncate">{guest.phone ?? "—"}</span>
                    </p>
                  </div>

                  {/* Events */}
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    {loadingGuestEvents ? (
                      <span className="h-6 w-24 animate-pulse rounded-full bg-black/5" />
                    ) : regs.length === 0 ? (
                      <span className="rounded-full border border-dashed border-black/30 px-2.5 py-0.5 text-xs text-black/45">
                        Not registered
                      </span>
                    ) : (
                      <>
                        {regs.slice(0, 2).map((e) => (
                          <span
                            key={e.id}
                            title={e.name}
                            className="max-w-[10rem] truncate rounded-full border-2 border-teal-600 px-2.5 py-0.5 text-xs font-semibold text-teal-700"
                          >
                            {e.name}
                          </span>
                        ))}
                        {regs.length > 2 && (
                          <span
                            title={regs
                              .slice(2)
                              .map((e) => e.name)
                              .join(", ")}
                            className="rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white"
                          >
                            +{regs.length - 2}
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {/* Action */}
                  <div className="md:justify-self-end">
                    <button
                      type="button"
                      onClick={() => setEditing(guest)}
                      aria-label={`Edit ${displayName(guest)}`}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border-2 border-black px-4 text-sm font-semibold text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                    >
                      <FilePenLine className="h-3.5 w-3.5" aria-hidden />
                      Edit
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Pagination */}
        {!error && (offset > 0 || guests.length >= PAGE_SIZE) && (
          <nav
            aria-label="Pagination"
            className="flex items-center justify-between gap-3"
          >
            <p className="text-sm tabular-nums text-black/55">
              {guests.length > 0
                ? `Guests ${offset + 1}–${offset + guests.length}`
                : "End of list"}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                className={pillOutline}
                disabled={offset === 0 || loading}
                onClick={() => setOffset((v) => Math.max(0, v - PAGE_SIZE))}
              >
                Previous
              </button>
              <button
                type="button"
                className={pillOutline}
                disabled={guests.length < PAGE_SIZE || loading}
                onClick={() => setOffset((v) => v + PAGE_SIZE)}
              >
                Next
              </button>
            </div>
          </nav>
        )}
      </div>

      {/* Add / edit guest */}
      {(creating || editing) && (
        <ModalOverlay
          onClose={closeForm}
          label={editing ? "Edit guest" : "Add guest"}
        >
          <div className="w-full max-w-2xl rounded-3xl border-2 border-black bg-white p-6 shadow-[6px_6px_0_0_#0d9488] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
                  Guest profile
                </p>
                <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight text-black">
                  {editing ? "Edit guest" : "Add guest"}
                </h3>
              </div>
              <CloseButton onClick={closeForm} />
            </div>
            <GuestForm
              guest={editing ?? undefined}
              onCancel={closeForm}
              onSaved={() => {
                closeForm();
                void load();
              }}
            />
          </div>
        </ModalOverlay>
      )}

      {/* Event picker for imports */}
      {eventPickerOpen && (
        <ModalOverlay onClose={closePicker} label="Choose an event">
          <div className="w-full max-w-lg rounded-3xl border-2 border-black bg-white p-6 shadow-[6px_6px_0_0_#0d9488] sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
                  Guest onboarding
                </p>
                <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-black">
                  Choose an event
                </h2>
                <p className="mt-1.5 text-sm text-black/60">
                  Guest imports and registrations are kept separate for each
                  event.
                </p>
              </div>
              <CloseButton onClick={closePicker} />
            </div>

            <div className="mt-6 max-h-[50vh] space-y-2.5 overflow-y-auto pr-1">
              {loadingEvents ? (
                <div className="flex justify-center py-8 text-black/50">
                  <LoaderCircle className="h-5 w-5 animate-spin" />
                </div>
              ) : events.length === 0 ? (
                <p className="rounded-2xl border-2 border-dashed border-black/25 p-6 text-center text-sm text-black/60">
                  No active events are available. Create an event before
                  importing guests.
                </p>
              ) : (
                events.map((event) => (
                  <button
                    type="button"
                    key={event.id}
                    onClick={() => {
                      setGuestEvent(event);
                      setEventPickerOpen(false);
                    }}
                    className="group flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl border-2 border-black/15 p-4 text-left transition hover:-translate-y-0.5 hover:border-black hover:shadow-[4px_4px_0_0_#0d9488] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-black">
                        {event.name}
                      </span>
                      <span className="mt-1 inline-block rounded-full border border-black/20 px-2 py-0.5 text-xs font-medium capitalize text-black/55">
                        {event.status}
                      </span>
                    </span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white transition group-hover:bg-black">
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </ModalOverlay>
      )}

      {guestEvent && (
        <EventGuestPanel
          eventId={guestEvent.id}
          eventName={guestEvent.name}
          onClose={() => setGuestEvent(null)}
        />
      )}
    </>
  );
}
