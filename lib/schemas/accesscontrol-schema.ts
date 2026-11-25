import * as z from "zod";

// Access control levels
export const AccessLevelSchema = z.object({
  id: z.number().int(),
  event_id: z.number().int(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().nullable().optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  is_active: z.boolean(),
  allowedZoneIds: z.array(z.number().int()).default([]),
});

export type AccessLevel = z.infer<typeof AccessLevelSchema>;

// Security zones
export const SecurityZoneSchema = z.object({
  id: z.number().int(),
  event_id: z.number().int(),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  description: z.string().nullable().optional(),
  is_active: z.boolean(),
});

export type SecurityZone = z.infer<typeof SecurityZoneSchema>;

// AccessLevels and SecurityZones for an event
export const EventAccessControlSchema = z.object({
  id: z.number().int(),
  levels: z.array(AccessLevelSchema),
  zones: z.array(SecurityZoneSchema),
});

export type EventAccessControl = z.infer<typeof EventAccessControlSchema>;
