import {
  FiAward,
  FiBriefcase,
  FiGlobe,
  FiHeart,
  FiMusic,
  FiMoreHorizontal,
} from "react-icons/fi";
import type { IconType } from "react-icons";

export const LIMITS = {
  name: 200,

  slug: 100,

  website: 500,
} as const;

export const SLUG_MIN = 3;

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Shown as the prefix of the workspace URL field. Change to your real domain.

export const WORKSPACE_HOST = "liinke.com";

// These values are sent to the backend as `category`.

export const ORG_TYPES: {
  id: string;

  label: string;

  description: string;

  icon: IconType;
}[] = [
  {
    id: "university",

    label: "University",

    description: "Graduations, alumni and campus events",

    icon: FiAward,
  },

  {
    id: "corporate",

    label: "Corporate",

    description: "Conferences, AGMs and launches",

    icon: FiBriefcase,
  },

  {
    id: "government",

    label: "Government or NGO",

    description: "Summits, delegates and VIP access",

    icon: FiGlobe,
  },

  {
    id: "religious",

    label: "Religious organization",

    description: "Conferences, crusades and leadership events",

    icon: FiHeart,
  },

  {
    id: "entertainment",

    label: "Entertainment or sports",

    description: "Media, crew and backstage access",

    icon: FiMusic,
  },

  {
    id: "other",

    label: "Something else",

    description: "Any other institution or group",

    icon: FiMoreHorizontal,
  },
];

export const STEPS = [
  {
    title: "What's your organization called?",

    hint: "This appears on your passes, emails and registration pages.",
  },

  {
    title: "What kind of organization is it?",

    hint: "We'll suggest templates and access levels that fit.",
  },

  {
    title: "Add a few finishing touches",

    hint: "Check your timezone. Website and logo are optional and can be added later.",
  },
] as const;

export const MAX_LOGO_MB = 2;

export const ACCEPTED_LOGO = [
  "image/png",

  "image/jpeg",

  "image/svg+xml",

  "image/webp",
];

/* -------------------------------------------------------------------------- */
