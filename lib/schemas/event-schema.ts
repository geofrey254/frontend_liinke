import * as z from "zod";

// Event lifecycle status
export const EventStatusSchema = z.enum([
  "draft",
  "published",
  "cancelled",
  "completed",
  "archived",
]);

export type EventStatus = z.infer<typeof EventStatusSchema>;

const EventDateTimeSchema = z.union([
  z.string().datetime({ offset: true }),
  z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, {
    message: "Enter a valid date and time",
  }),
]);

function slugifyEventName(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100)
    .replace(/-+$/, "");
}

// Create Event
export const CreateEventSchema = z
  .object({
    organization_id: z.number().int().positive("Organization ID is required"),

    created_by_user_id: z.number().int().positive().nullable().optional(),

    name: z.string().min(1, "Event name is required").max(200),

    slug: z.string().max(100).optional(),

    description: z.string().nullable().optional(),

    timezone_name: z.string().max(64).default("Africa/Nairobi"),

    start_at: EventDateTimeSchema.nullable().optional(),

    end_at: EventDateTimeSchema.nullable().optional(),

    registration_opens_at: EventDateTimeSchema.nullable().optional(),

    registration_closes_at: EventDateTimeSchema.nullable().optional(),

    venue_name: z.string().max(200).nullable().optional(),

    venue_address: z.string().max(500).nullable().optional(),

    capacity: z.number().int().nonnegative().nullable().optional(),

    registration_enabled: z.boolean().default(false),
  })
  .refine(
    (data) =>
      !data.start_at ||
      !data.end_at ||
      new Date(data.end_at) >= new Date(data.start_at),
    {
      message: "Event end time must be after or equal to start time",
      path: ["end_at"],
    },
  )
  .refine(
    (data) =>
      !data.registration_opens_at ||
      !data.registration_closes_at ||
      new Date(data.registration_closes_at) >=
        new Date(data.registration_opens_at),
    {
      message:
        "Registration closing time must be after or equal to opening time",
      path: ["registration_closes_at"],
    },
  )
  .transform((data) => ({
    ...data,
    slug: slugifyEventName(data.slug || data.name),
  }))
  .refine((data) => data.slug.length > 0, {
    message: "Event name must contain letters or numbers",
    path: ["name"],
  });

export type CreateEventPayload = z.infer<typeof CreateEventSchema>;

// Event Response
export const EventSchema = z.object({
  id: z.number().int(),

  organization_id: z.number().int(),

  created_by_user_id: z.number().int().nullable(),

  name: z.string(),

  slug: z.string(),

  description: z.string().nullable(),

  timezone_name: z.string(),

  start_at: z.string().nullable(),

  end_at: z.string().nullable(),

  registration_opens_at: z.string().nullable(),

  registration_closes_at: z.string().nullable(),

  venue_name: z.string().nullable(),

  venue_address: z.string().nullable(),

  capacity: z.number().int().nullable(),

  registration_enabled: z.boolean(),

  status: EventStatusSchema,

  published_at: z.string().nullable(),

  created_at: z.string(),

  updated_at: z.string(),
});

export type Event = z.infer<typeof EventSchema>;

// Current Event
export const CurrentEventSchema = z.object({
  event: EventSchema,
});

export type CurrentEvent = z.infer<typeof CurrentEventSchema>;

// Update Event
export const UpdateEventSchema = z.object({
  name: z.string().min(1).max(200).optional(),

  slug: z.string().min(1).max(100).optional(),

  description: z.string().nullable().optional(),

  timezone_name: z.string().max(64).optional(),

  start_at: EventDateTimeSchema.nullable().optional(),

  end_at: EventDateTimeSchema.nullable().optional(),

  registration_opens_at: EventDateTimeSchema.nullable().optional(),

  registration_closes_at: EventDateTimeSchema.nullable().optional(),

  venue_name: z.string().max(200).nullable().optional(),

  venue_address: z.string().max(500).nullable().optional(),

  capacity: z.number().int().nonnegative().nullable().optional(),

  registration_enabled: z.boolean().optional(),
});

export type UpdateEventPayload = z.infer<typeof UpdateEventSchema>;
