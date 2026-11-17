"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Search, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Guest, GuestInput } from "@/lib/guest-types";
import type { Event } from "@/lib/schemas/event-schema";
import EventGuestPanel from "./EventGuestPanel";

const emptyGuest: GuestInput = {
  full_name: "",
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  organization_name: "",
  job_title: "",
};

function errorMessage(data: unknown, fallback: string) {
  return typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string"
    ? data.error
    : fallback;
}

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

  const fields: [keyof GuestInput, string][] = [
    ["full_name", "Full name"],
    ["first_name", "First name"],
    ["last_name", "Last name"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["organization_name", "Organization/company"],
    ["job_title", "Job title"],
  ];

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {fields.map(([key, label]) => (
          <label key={key} className="space-y-1 text-sm font-medium">
            {label}
            <Input
              type={key === "email" ? "email" : "text"}
              value={values[key] ?? ""}
              onChange={(event) => update(key, event.target.value)}
              required={key === "full_name"}
            />
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving && <LoaderCircle className="animate-spin" />}
          {guest ? "Save changes" : "Create guest"}
        </Button>
      </div>
    </form>
  );
}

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
  const [guestEvents, setGuestEvents] = useState<Record<number, string[]>>({});
  const [loadingGuestEvents, setLoadingGuestEvents] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({
        limit: "50",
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
        const eventNames: Record<number, string[]> = {};
        for (const {
          event,
          registrations: eventRegistrations,
        } of registrations) {
          for (const registration of eventRegistrations) {
            if (typeof registration.guest_id !== "number") continue;
            eventNames[registration.guest_id] = [
              ...(eventNames[registration.guest_id] ?? []),
              event.name,
            ];
          }
        }
        setEvents(availableEvents);
        setGuestEvents(eventNames);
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

  return (
    <>
      <div className="">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.05em] text-black">
              Guest directory
            </h2>
            <p className="mt-2 text-sm text-black/55">
              Create, search, and update reusable guest profiles.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => void chooseImportEvent()}
              disabled={loadingEvents || loadingGuestEvents}
            >
              {loadingEvents ? (
                <LoaderCircle className="animate-spin" />
              ) : (
                <Upload />
              )}{" "}
              Import for event
            </Button>
            <Button onClick={() => setCreating(true)}>
              <Plus /> Add guest
            </Button>
          </div>
        </div>
        <div className="relative mt-6 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-black/40" />
          <Input
            className="pl-9"
            placeholder="Search name, email, or phone"
            value={search}
            onChange={(event) => {
              setOffset(0);
              setSearch(event.target.value);
            }}
          />
        </div>
        <div className="mt-4 max-w-md">
          <label className="text-sm font-medium">
            Filter by event
            <select
              className="mt-1 h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm"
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
        {creating || editing ? (
          <div className="mt-6 rounded-2xl border border-black/10 bg-[#fafafa] p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-bold">
                {editing ? "Edit guest" : "Add guest"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setCreating(false);
                  setEditing(null);
                }}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <GuestForm
              guest={editing ?? undefined}
              onCancel={() => {
                setCreating(false);
                setEditing(null);
              }}
              onSaved={() => {
                setCreating(false);
                setEditing(null);
                void load();
              }}
            />
          </div>
        ) : null}
        <div className="mt-6 overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-16 text-sm text-black/50">
              <LoaderCircle className="mr-2 animate-spin" /> Loading guests...
            </div>
          ) : error ? (
            <div className="py-12 text-center text-sm text-red-600">
              {error}
              <br />
              <Button
                className="mt-3"
                variant="outline"
                onClick={() => void load()}
              >
                Try again
              </Button>
            </div>
          ) : guests.filter(
              (guest) =>
                !eventFilter ||
                (guestEvents[guest.id] ?? []).includes(
                  events.find((event) => String(event.id) === eventFilter)
                    ?.name ?? "",
                ),
            ).length === 0 ? (
            <div className="py-16 text-center text-sm text-black/50">
              No guests found.
            </div>
          ) : (
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-black/10 text-xs uppercase tracking-wide text-black/45">
                <tr>
                  <th className="px-3 py-3">Guest</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Organization</th>
                  <th className="px-3 py-3">Events</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {guests
                  .filter(
                    (guest) =>
                      !eventFilter ||
                      (guestEvents[guest.id] ?? []).includes(
                        events.find((event) => String(event.id) === eventFilter)
                          ?.name ?? "",
                      ),
                  )
                  .map((guest) => (
                    <tr key={guest.id}>
                      <td className="px-3 py-4 font-semibold">
                        {guest.full_name}
                      </td>
                      <td className="px-3 py-4 text-black/60">
                        {guest.email ?? "—"}
                      </td>
                      <td className="px-3 py-4 text-black/60">
                        {guest.phone ?? "—"}
                      </td>
                      <td className="px-3 py-4 text-black/60">
                        {guest.organization_name ?? "—"}
                      </td>
                      <td className="max-w-56 px-3 py-4 text-black/60">
                        {guestEvents[guest.id]?.join(", ") ?? "Not registered"}
                      </td>
                      <td className="px-3 py-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditing(guest)}
                        >
                          <Pencil /> Edit
                        </Button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={offset === 0 || loading}
            onClick={() => setOffset((value) => Math.max(0, value - 50))}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            disabled={guests.length < 50 || loading}
            onClick={() => setOffset((value) => value + 50)}
          >
            Next
          </Button>
        </div>
      </div>
      {eventPickerOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="guest-import-event-title"
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
                  Guest onboarding
                </p>
                <h2
                  id="guest-import-event-title"
                  className="mt-2 text-xl font-extrabold"
                >
                  Choose an event
                </h2>
                <p className="mt-1 text-sm text-black/55">
                  Guest imports and registrations are kept separate for each
                  event.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEventPickerOpen(false)}
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-5 space-y-2">
              {events.length === 0 ? (
                <p className="rounded-xl border border-dashed border-black/15 p-5 text-center text-sm text-black/55">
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
                    className="flex w-full items-center justify-between rounded-xl border border-black/10 p-4 text-left hover:border-teal-600 hover:bg-teal-50"
                  >
                    <span>
                      <span className="block font-semibold">{event.name}</span>
                      <span className="mt-1 block text-xs capitalize text-black/50">
                        {event.status}
                      </span>
                    </span>
                    <span className="text-sm font-semibold text-teal-700">
                      Open
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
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
