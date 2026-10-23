import { LIMITS } from "./onboardingConfig";

export function slugify(value: string, trimEnd = true) {
  let slug = value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .slice(0, LIMITS.slug);

  if (trimEnd) slug = slug.replace(/-+$/, "");

  return slug;
}

export function normalizeWebsite(value: string) {
  return value.trim().replace(/^https?:\/\//i, "");
}

export function isValidWebsite(value: string) {
  const host = normalizeWebsite(value);

  if (!host) return true;

  try {
    const url = new URL(`https://${host}`);
    return url.hostname.includes(".") && !/\s/.test(host);
  } catch {
    return false;
  }
}

export function getTimezones(detected: string) {
  let zones: string[] = [];

  try {
    zones =
      (
        Intl as unknown as {
          supportedValuesOf?: (key: string) => string[];
        }
      ).supportedValuesOf?.("timeZone") ?? [];
  } catch {
    zones = [];
  }

  const set = new Set(["UTC", detected, ...zones]);

  return Array.from(set).sort((a, b) =>
    a === "UTC" ? -1 : b === "UTC" ? 1 : a.localeCompare(b),
  );
}
