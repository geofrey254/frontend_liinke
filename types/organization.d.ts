export interface Organization {
  id: number;
  name: string;
  slug: string;
  category: string;
  logo_url: string | null;
  website_url: string | null;
  timezone: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganizationResponse {
  organization: Organization;
}

export interface OrganizationMembership {
  id: number;
  user_id: number;
  organization_id: number;
  role: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export type CurrentOrganization = {
  organization: Organization;
  membership: OrganizationMembership;
};
