import { AccessLevel, SecurityZone } from "@/types/access";

// Placeholder data matching the design. Replace with real data from your API.
export const SAMPLE_ZONES: SecurityZone[] = [
  {
    id: "main-hall",
    name: "Main hall",
    description: "Keynotes and general sessions",
  },
  {
    id: "networking",
    name: "Networking lounge",
    description: "Open networking and refreshments",
  },
  {
    id: "green-room",
    name: "Green room",
    description: "Speaker preparation area",
  },
  {
    id: "back-of-house",
    name: "Back of house",
    description: "Operations and loading areas",
  },
];

export const SAMPLE_LEVELS: AccessLevel[] = [
  {
    id: "general",
    name: "General access",
    description: "Standard attendee access",
    idRequired: false,
    allowedZoneIds: ["main-hall", "networking"],
  },
  {
    id: "vip",
    name: "VIP",
    description: "Premium guest and hospitality access",
    idRequired: true,
    allowedZoneIds: ["main-hall", "networking", "green-room"],
  },
  {
    id: "staff",
    name: "Staff",
    description: "Operational and event team access",
    idRequired: true,
    allowedZoneIds: ["main-hall", "networking", "green-room", "back-of-house"],
  },
  {
    id: "speaker",
    name: "Speaker",
    description: "Stage, green room, and guest areas",
    idRequired: true,
    allowedZoneIds: ["main-hall", "networking", "green-room", "back-of-house"],
  },
  {
    id: "vendor",
    name: "Vendor",
    description: "Time-bound supplier access",
    idRequired: true,
    allowedZoneIds: ["main-hall", "back-of-house"],
  },
];
