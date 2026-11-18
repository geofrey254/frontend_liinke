export type AccessLevel = {
  id: string;
  name: string;
  description: string;
  idRequired: boolean;
  /** ids of the security zones this level may enter */
  allowedZoneIds: string[];
};

export type SecurityZone = {
  id: string;
  name: string;
  description: string;
};

export type EventOption = {
  slug: string;
  name: string;
};
