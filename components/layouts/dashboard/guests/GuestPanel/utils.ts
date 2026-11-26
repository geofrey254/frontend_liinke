import type { AccessLevel, ImportRow } from "@/lib/guest-types";

/** Pull a readable message out of an API error body. */
export function message(data: unknown, fallback: string) {
  if (typeof data !== "object" || data === null) return fallback;
  if ("error" in data && typeof data.error === "string") return data.error;
  if ("details" in data && Array.isArray(data.details)) {
    const details = data.details
      .map((detail) => {
        if (typeof detail !== "object" || detail === null) return null;
        const location =
          "loc" in detail && Array.isArray(detail.loc)
            ? detail.loc.join(".")
            : "field";
        const reason =
          "msg" in detail && typeof detail.msg === "string"
            ? detail.msg
            : "is invalid";
        return `${location}: ${reason}`;
      })
      .filter((detail): detail is string => Boolean(detail));
    if (details.length > 0) return details.join("; ");
  }
  return fallback;
}

export const levelName = (level: AccessLevel, index = 0) =>
  String(level.name ?? level.label ?? `Access level ${index + 1}`);

export const levelColor = (level: AccessLevel) =>
  typeof level.color === "string" && level.color ? level.color : "#0d9488";

export const initials = (name: string) =>
  name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

/** One-line description of an import row, for the review list. */
export function importRowSummary(row: ImportRow, accessLevels: AccessLevel[]) {
  const fromNormalized = () => {
    if (!row.normalized_data) return null;
    try {
      const normalized = JSON.parse(row.normalized_data) as {
        full_name?: string;
        email?: string;
        access_level_id?: number;
      };
      const level = accessLevels.find(
        (item) => Number(item.id) === normalized.access_level_id,
      );
      return (
        [normalized.full_name || normalized.email, level && levelName(level)]
          .filter(Boolean)
          .join(" · ") || null
      );
    } catch {
      return null;
    }
  };
  const fromRaw = () => {
    try {
      const raw = JSON.parse(row.raw_data) as Record<string, unknown>;
      return (
        Object.values(raw)
          .filter((v) => v !== null && v !== "")
          .slice(0, 3)
          .map(String)
          .join(", ") || null
      );
    } catch {
      return null;
    }
  };
  return fromNormalized() ?? fromRaw() ?? "Empty row";
}
