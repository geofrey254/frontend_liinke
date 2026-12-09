"use client";

import * as React from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import * as z from "zod";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import {
  CreateEventSchema,
  type CreateEventPayload,
  type Event,
} from "@/lib/schemas/event-schema";
import { useOrganization } from "@/components/layouts/dashboard/organization-provider";
import type { EventFormSection } from "./modalSideBar";

const sectionFields: Record<
  EventFormSection,
  Array<keyof z.input<typeof CreateEventSchema>>
> = {
  basics: ["name", "description"],
  schedule: [
    "start_at",
    "end_at",
    "timezone_name",
    "venue_name",
    "venue_address",
  ],
  guests: [
    "capacity",
    "registration_enabled",
    "registration_opens_at",
    "registration_closes_at",
  ],
};

const sectionContent: Record<
  EventFormSection,
  { eyebrow: string; title: string; description: string }
> = {
  basics: {
    eyebrow: "Step 1 of 3",
    title: "Tell us about your event",
    description:
      "Give your event a clear identity so your team and guests know what to expect.",
  },
  schedule: {
    eyebrow: "Step 2 of 3",
    title: "Set the time and place",
    description:
      "Add the details people need to plan their attendance and arrive prepared.",
  },
  guests: {
    eyebrow: "Step 3 of 3",
    title: "Plan the guest experience",
    description:
      "Choose how registration works and set a comfortable limit for attendance.",
  },
};

function toDateTimeLocal(value: string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(0, 16);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

type EventDayItem = {
  id: number;
  day_number: number;
  title: string;
  day_date: string;
  start_at: string | null;
  end_at: string | null;
  venue_name: string | null;
  venue_address: string | null;
  capacity: number | null;
  status: string;
};

export function EventForm({
  activeSection,
  onCancel,
  onSectionChange,
  onSectionComplete,
  initialEvent,
}: {
  activeSection: EventFormSection;
  onCancel: () => void;
  onSectionChange: (section: EventFormSection) => void;
  onSectionComplete: (section: EventFormSection) => void;
  initialEvent?: Event;
}) {
  const { organization } = useOrganization();
  const form = useForm<
    z.input<typeof CreateEventSchema>,
    undefined,
    CreateEventPayload
  >({
    resolver: zodResolver(CreateEventSchema),
    mode: "onChange",
    defaultValues: {
      organization_id: initialEvent?.organization_id ?? organization.id,
      name: initialEvent?.name ?? "",
      slug: initialEvent?.slug ?? "",
      timezone_name:
        initialEvent?.timezone_name ??
        Intl.DateTimeFormat().resolvedOptions().timeZone ??
        "UTC",
      registration_enabled: initialEvent?.registration_enabled ?? false,
      description: initialEvent?.description ?? "",
      start_at: toDateTimeLocal(initialEvent?.start_at),
      end_at: toDateTimeLocal(initialEvent?.end_at),
      registration_opens_at: toDateTimeLocal(
        initialEvent?.registration_opens_at,
      ),
      registration_closes_at: toDateTimeLocal(
        initialEvent?.registration_closes_at,
      ),
      venue_name: initialEvent?.venue_name ?? null,
      venue_address: initialEvent?.venue_address ?? null,
      capacity: initialEvent?.capacity ?? null,
    },
  });
  const [registrationOpensAt, registrationClosesAt] = useWatch({
    control: form.control,
    name: ["registration_opens_at", "registration_closes_at"],
  });
  const [now, setNow] = React.useState(() => Date.now());
  const [isSaving, setIsSaving] = React.useState(false);
  const [scheduleEventId, setScheduleEventId] = React.useState<string>(
    initialEvent?.id ? String(initialEvent.id) : "",
  );
  const [eventDays, setEventDays] = React.useState<EventDayItem[]>([]);
  const [savingDayId, setSavingDayId] = React.useState<number | null>(null);
  const [scheduleReload, setScheduleReload] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  React.useEffect(() => {
    if (!scheduleEventId) return;
    let active = true;
    fetch(`/api/events/${scheduleEventId}/days`, { cache: "no-store" })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok)
          throw new Error(payload?.error ?? "Could not load event days.");
        return payload;
      })
      .then((payload) => {
        if (active)
          setEventDays(
            Array.isArray(payload) ? payload : (payload?.days ?? []),
          );
      })
      .catch((error) => {
        if (active)
          toast.error(
            error instanceof Error
              ? error.message
              : "Could not load event days.",
          );
      });
    return () => {
      active = false;
    };
  }, [scheduleEventId, scheduleReload]);

  async function saveEventDay(day: EventDayItem) {
    if (!scheduleEventId) return;
    setSavingDayId(day.id);
    try {
      const response = await fetch(
        `/api/events/${scheduleEventId}/days/${day.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            start_at: day.start_at
              ? new Date(day.start_at).toISOString()
              : null,
            end_at: day.end_at ? new Date(day.end_at).toISOString() : null,
            venue_name: day.venue_name,
            venue_address: day.venue_address,
            capacity: day.capacity,
          }),
        },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(
          payload?.error ?? payload?.detail ?? "Could not save this day.",
        );
      toast.success(`${day.title} schedule saved`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not save this day.",
      );
    } finally {
      setSavingDayId(null);
    }
  }

  async function onSubmit(data: CreateEventPayload, isDraft = false) {
    setIsSaving(true);
    try {
      const targetEventId =
        initialEvent?.id ?? (scheduleEventId ? Number(scheduleEventId) : null);
      const response = await fetch(
        targetEventId
          ? `/api/events/${targetEventId}`
          : isDraft
            ? "/api/events/draft"
            : "/api/events",
        {
          method: targetEventId ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );

      const responseData = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          responseData?.error ??
            responseData?.detail ??
            `Failed to ${isDraft ? "save the draft" : "create the event"}.`,
        );
      }

      const savedId =
        responseData?.data?.id ?? responseData?.id ?? initialEvent?.id;
      if (savedId) {
        setScheduleEventId(String(savedId));
        setScheduleReload((value) => value + 1);
      }
      toast.success(isDraft ? "Draft saved" : "Event created", {
        description: isDraft
          ? "Your draft is ready to edit from the Drafts tab."
          : "Your event has been created successfully.",
        position: "bottom-right",
      });
      window.dispatchEvent(new Event("events:changed"));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleContinue() {
    const isValid = await form.trigger(sectionFields[activeSection]);
    if (!isValid) return;

    onSectionComplete(activeSection);
    if (activeSection === "basics") onSectionChange("schedule");
    if (activeSection === "schedule") onSectionChange("guests");
  }

  async function handleSaveDraft() {
    try {
      const isValid = await form.trigger();
      if (!isValid) return;

      await onSubmit(form.getValues() as CreateEventPayload, true);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to save the draft.",
      );
    }
  }

  async function handlePublish() {
    try {
      const isValid = await form.trigger();
      const targetEventId =
        initialEvent?.id ?? (scheduleEventId ? Number(scheduleEventId) : null);
      if (!isValid || !targetEventId) return;

      setIsSaving(true);
      const data = form.getValues() as CreateEventPayload;
      const updateResponse = await fetch(`/api/events/${targetEventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const updateData = await updateResponse.json().catch(() => null);

      if (!updateResponse.ok) {
        throw new Error(
          updateData?.error ?? updateData?.detail ?? "Failed to save event.",
        );
      }

      const publishResponse = await fetch(
        `/api/events/${targetEventId}/publish`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        },
      );
      const publishData = await publishResponse.json().catch(() => null);

      if (!publishResponse.ok) {
        throw new Error(
          publishData?.error ??
            publishData?.detail ??
            "Failed to publish event.",
        );
      }

      toast.success("Event published", {
        description: "Your event is now visible to guests.",
        position: "bottom-right",
      });
      window.dispatchEvent(new Event("events:changed"));
      onCancel();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to publish event.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const content = sectionContent[activeSection];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="border-b border-black/10 pb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
          {content.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
          {content.title}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          {content.description}
        </p>
      </div>
      <form
        id="form-rhf-demo"
        onSubmit={form.handleSubmit((data) => onSubmit(data))}
      >
        <FieldGroup>
          {activeSection === "basics" && (
            <>
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="form-rhf-demo-title">
                      Event name
                    </FieldLabel>
                    <Input
                      {...field}
                      id="form-rhf-demo-title"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. Global Partner Forum 2027"
                      autoComplete="off"
                      className="py-6"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="form-rhf-demo-description">
                      Event description
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        value={field.value ?? ""}
                        id="form-rhf-demo-description"
                        placeholder="What should guests know about this event?"
                        rows={6}
                        className="min-h-32 resize-none"
                        aria-invalid={fieldState.invalid}
                      />
                      <InputGroupAddon align="block-end">
                        <InputGroupText className="tabular-nums">
                          {field.value?.length || 0}/500 characters
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>
                    <FieldDescription>
                      A short description helps your team communicate the
                      purpose of the event.
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </>
          )}
          {activeSection === "schedule" && (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <Controller
                  name="timezone_name"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="event-timezone">Timezone</FieldLabel>
                      <select
                        {...field}
                        id="event-timezone"
                        aria-invalid={fieldState.invalid}
                        className="rounded-md border border-input bg-background px-3 py-3"
                      >
                        {[
                          "UTC",
                          "Africa/Nairobi",
                          "America/Los_Angeles",
                          "America/New_York",
                          "Asia/Dubai",
                          "Asia/Kolkata",
                          "Asia/Singapore",
                          "Europe/London",
                          "Europe/Paris",
                        ].map((timezone) => (
                          <option key={timezone} value={timezone}>
                            {timezone}
                          </option>
                        ))}
                      </select>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
              <div className="grid gap-6 md:grid-cols-2">
                {(
                  [
                    ["start_at", "Start time"],
                    ["end_at", "End time"],
                    ["registration_opens_at", "Registration opens"],
                    ["registration_closes_at", "Registration closes"],
                  ] as const
                ).map(([name, label]) => (
                  <Controller
                    key={name}
                    name={name}
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`event-${name}`}>
                          {label}
                        </FieldLabel>
                        <Input
                          {...field}
                          id={`event-${name}`}
                          type="datetime-local"
                          value={field.value ?? ""}
                          onChange={(event) =>
                            field.onChange(event.target.value || null)
                          }
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && (
                          <FieldError errors={[fieldState.error]} />
                        )}
                      </Field>
                    )}
                  />
                ))}
              </div>
              {scheduleEventId ? (
                <div className="space-y-4 rounded-2xl border border-black/10 bg-black/[0.02] p-4">
                  <div>
                    <h3 className="font-semibold">Daily schedule</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Liinke creates one event day for each calendar date
                      between the event start and end. You can adjust each
                      day&apos;s entry window independently.
                    </p>
                  </div>
                  {eventDays.map((day) => (
                    <div
                      key={day.id}
                      className="rounded-xl border border-black/10 bg-white p-4"
                    >
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold">{day.title}</div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(
                            `${day.day_date}T00:00:00`,
                          ).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <Field>
                          <FieldLabel>Entry opens</FieldLabel>
                          <Input
                            type="datetime-local"
                            value={toDateTimeLocal(day.start_at) ?? ""}
                            onChange={(event) =>
                              setEventDays((current) =>
                                current.map((item) =>
                                  item.id === day.id
                                    ? {
                                        ...item,
                                        start_at: event.target.value
                                          ? new Date(
                                              event.target.value,
                                            ).toISOString()
                                          : null,
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </Field>
                        <Field>
                          <FieldLabel>Entry closes</FieldLabel>
                          <Input
                            type="datetime-local"
                            value={toDateTimeLocal(day.end_at) ?? ""}
                            onChange={(event) =>
                              setEventDays((current) =>
                                current.map((item) =>
                                  item.id === day.id
                                    ? {
                                        ...item,
                                        end_at: event.target.value
                                          ? new Date(
                                              event.target.value,
                                            ).toISOString()
                                          : null,
                                      }
                                    : item,
                                ),
                              )
                            }
                          />
                        </Field>
                      </div>
                      <div className="mt-3 max-w-xs">
                        <Field>
                          <FieldLabel>
                            Daily attendance capacity (optional)
                          </FieldLabel>
                          <Input
                            type="number"
                            min="0"
                            value={day.capacity ?? ""}
                            onChange={(event) =>
                              setEventDays((current) =>
                                current.map((item) =>
                                  item.id === day.id
                                    ? {
                                        ...item,
                                        capacity:
                                          event.target.value === ""
                                            ? null
                                            : Number(event.target.value),
                                      }
                                    : item,
                                ),
                              )
                            }
                            placeholder="Use event capacity"
                          />
                        </Field>
                      </div>
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => void saveEventDay(day)}
                          disabled={savingDayId === day.id}
                          className="rounded-full border border-black/15 px-4 py-2 text-sm font-semibold hover:border-black disabled:opacity-50"
                        >
                          {savingDayId === day.id
                            ? "Saving…"
                            : "Save day schedule"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-xl bg-black/[0.03] p-3 text-sm text-muted-foreground">
                  After saving the event, Liinke will generate its daily
                  schedule here. Each day can have its own entry window.
                </p>
              )}
              <Controller
                name="venue_name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="event-venue-name">
                      Venue name
                    </FieldLabel>
                    <Input
                      {...field}
                      id="event-venue-name"
                      value={field.value ?? ""}
                      placeholder="e.g. Nairobi Convention Centre"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                name="venue_address"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="event-venue-address">
                      Venue address
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupTextarea
                        {...field}
                        id="event-venue-address"
                        value={field.value ?? ""}
                        placeholder="Street, city, country"
                        rows={3}
                        aria-invalid={fieldState.invalid}
                      />
                    </InputGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </>
          )}
          {activeSection === "guests" && (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <Controller
                  name="capacity"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="event-capacity">
                        Guest capacity
                      </FieldLabel>
                      <Input
                        {...field}
                        id="event-capacity"
                        type="number"
                        min="0"
                        value={field.value ?? ""}
                        onChange={(event) =>
                          field.onChange(
                            event.target.value === ""
                              ? null
                              : event.target.valueAsNumber,
                          )
                        }
                        placeholder="e.g. 500"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
              <Controller
                name="registration_enabled"
                control={form.control}
                render={({ field }) => {
                  const registrationIsOpen =
                    field.value &&
                    (!registrationOpensAt ||
                      new Date(registrationOpensAt).getTime() <= now) &&
                    (!registrationClosesAt ||
                      new Date(registrationClosesAt).getTime() >= now);

                  return (
                    <Field>
                      <label className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={field.value}
                          onChange={field.onChange}
                          className="mt-1 h-4 w-4"
                        />
                        <span>
                          <FieldLabel>Open registration</FieldLabel>
                          <FieldDescription>
                            {registrationIsOpen
                              ? "Registration is currently open."
                              : "Registration is currently closed until the configured opening time."}
                          </FieldDescription>
                        </span>
                      </label>
                    </Field>
                  );
                }}
              />
            </>
          )}
        </FieldGroup>
        <div className="mt-10 flex flex-col-reverse gap-3 border-t border-black/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-5 py-3 text-sm font-semibold text-black/60 transition-colors hover:bg-black/5 hover:text-black"
          >
            Cancel
          </button>
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={isSaving}
              className="rounded-full border border-black/15 bg-white px-5 py-3 text-sm font-semibold transition-colors hover:border-black/40 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Saving..."
                : initialEvent?.status === "published"
                  ? "Save changes"
                  : "Save draft"}
            </button>
            {(initialEvent?.status === "draft" ||
              (!initialEvent && Boolean(scheduleEventId))) &&
              activeSection === "guests" && (
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={isSaving}
                  className="rounded-full bg-teal-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSaving ? "Publishing..." : "Publish event"}
                </button>
              )}
            {activeSection !== "guests" && (
              <button
                type="button"
                onClick={handleContinue}
                disabled={isSaving}
                className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue
              </button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
