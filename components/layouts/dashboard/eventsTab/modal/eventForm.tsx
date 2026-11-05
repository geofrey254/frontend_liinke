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
} from "@/lib/schemas/event-schema";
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

export function EventForm({
  activeSection,
  onCancel,
  onSectionChange,
  onSectionComplete,
}: {
  activeSection: EventFormSection;
  onCancel: () => void;
  onSectionChange: (section: EventFormSection) => void;
  onSectionComplete: (section: EventFormSection) => void;
}) {
  const form = useForm<
    z.input<typeof CreateEventSchema>,
    undefined,
    CreateEventPayload
  >({
    resolver: zodResolver(CreateEventSchema),
    mode: "onChange",
    defaultValues: {
      organization_id: 0,
      name: "",
      slug: "",
      timezone_name: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      registration_enabled: false,
      description: "",
      start_at: null,
      end_at: null,
      registration_opens_at: null,
      registration_closes_at: null,
      venue_name: null,
      venue_address: null,
      capacity: null,
    },
  });
  const [registrationOpensAt, registrationClosesAt] = useWatch({
    control: form.control,
    name: ["registration_opens_at", "registration_closes_at"],
  });
  const [now, setNow] = React.useState(() => Date.now());

  React.useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  function onSubmit(data: CreateEventPayload, isDraft = false) {
    toast(isDraft ? "Draft saved" : "Event ready to publish", {
      description: (
        <pre className="mt-2 w-[320px] overflow-x-auto rounded-md bg-code p-4 text-code-foreground">
          <code>{JSON.stringify(data, null, 2)}</code>
        </pre>
      ),
      position: "bottom-right",
      classNames: {
        content: "flex flex-col gap-2",
      },
      style: {
        "--border-radius": "calc(var(--radius)  + 4px)",
      } as React.CSSProperties,
    });
  }

  async function handleContinue() {
    const isValid = await form.trigger(sectionFields[activeSection]);
    if (!isValid) return;

    onSectionComplete(activeSection);
    if (activeSection === "basics") onSectionChange("schedule");
    if (activeSection === "schedule") onSectionChange("guests");
    if (activeSection === "guests") {
      await form.handleSubmit((data) => onSubmit(data))();
    }
  }

  function handleSaveDraft() {
    onSubmit(form.getValues() as CreateEventPayload, true);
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
                    <FieldLabel htmlFor={`event-${name}`}>{label}</FieldLabel>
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
          <Controller
            name="venue_name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="event-venue-name">Venue name</FieldLabel>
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
                <FieldLabel htmlFor="event-capacity">Guest capacity</FieldLabel>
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
              className="rounded-full border border-black/15 bg-white px-5 py-3 text-sm font-semibold transition-colors hover:border-black/40"
            >
              Save draft
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-black/80"
            >
              {activeSection === "guests" ? "Create event" : "Continue"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
