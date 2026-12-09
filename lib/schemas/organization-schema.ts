import * as z from "zod";

export const CreateOrganizationSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  slug: z.string().min(1, "Organization slug is required"),
  category: z.string().min(1, "Organization category is required"),
  logo_url: z.string().url("Invalid logo URL").nullable().optional(),
  website_url: z.string().url("Invalid website URL").nullable().optional(),
  timezone: z.string().nullable(),
});

export type CreateOrganizationPayload = z.infer<
  typeof CreateOrganizationSchema
>;

export const OrganizationSchema = z.object({
  id: z.number(),
  name: z.string(),
  slug: z.string(),
  category: z.string(),
  logo_url: z.string().nullable().optional(),
  website_url: z.string().nullable().optional(),
  timezone: z.string().nullable(),
  is_active: z.boolean(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Organization = z.infer<typeof OrganizationSchema>;

const MembershipSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  organization_id: z.number(),
  role: z.enum(["owner", "admin", "member", "security"]),
  status: z.string(),
  permissions: z.array(z.string()).nullable().optional(),
  effective_permissions: z.array(z.string()).optional(),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type OrganizationMembership = z.infer<typeof MembershipSchema>;

export const CurrentOrganizationSchema = z.object({
  organization: OrganizationSchema,
  membership: MembershipSchema,
});

export type CurrentOrganization = z.infer<typeof CurrentOrganizationSchema>;
