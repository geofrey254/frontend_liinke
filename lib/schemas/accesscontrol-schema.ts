import * as z from "zod";

// The exact access-level fields returned by the backend.
export const AccessLevelResponseSchema = z.object({
  id: z.number().int(),
  event_id: z.number().int(),
  name: z.string().min(1).max(120),
  code: z.string().min(1).max(60),
  description: z.string().nullable().optional(),
  color: z.string().nullable().optional(),
  is_active: z.boolean(),
});

export type AccessLevelResponse = z.infer<typeof AccessLevelResponseSchema>;

// Frontend access level, enriched with its permitted security-zone IDs.
export const AccessLevelSchema = AccessLevelResponseSchema.extend({
  allowedZoneIds: z.array(z.number().int()),
});

export type AccessLevel = z.infer<typeof AccessLevelSchema>;

// The exact security-zone fields returned by the backend.
export const SecurityZoneSchema = z.object({
  id: z.number().int(),
  event_id: z.number().int(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().nullable().optional(),
  is_active: z.boolean(),
});

export type SecurityZone = z.infer<typeof SecurityZoneSchema>;

export const EventAccessControlSchema = z.object({
  id: z.number().int(),
  levels: z.array(AccessLevelResponseSchema),
  zones: z.array(SecurityZoneSchema),
});

export type EventAccessControl = z.infer<typeof EventAccessControlSchema>;
