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
