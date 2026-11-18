"use client";

import { useEffect, useState } from "react";
import { MdClose } from "react-icons/md";
import { LoaderCircle } from "lucide-react";
import {
  AccessLevel,
  AccessLevelSchema,
} from "@/lib/schemas/accesscontrol-schema";

const FormSchema = AccessLevelSchema.pick({
  name: true,
  code: true,
  description: true,
  color: true,
  is_active: true,
});

type FormValues = {
  name: string;
  code: string;
  description: string;
  color: string;
  is_active: boolean;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const DEFAULT_COLOR = "#0d9488";

const inputClass =
  "h-10 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20";

export default function AccessLevelModal({
  eventId,
  level,
  onClose,
  onSaved,
}: {
  eventId: number;
  level?: AccessLevel;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEditing = level !== undefined;

  const [values, setValues] = useState<FormValues>({
    name: level?.name ?? "",
    code: level?.code ?? "",
    description: level?.description ?? "",
    color: level?.color ?? DEFAULT_COLOR,
    is_active: level?.is_active ?? true,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Close on Escape (unless a save is in flight).
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isSaving, onClose]);

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const parsed = FormSchema.safeParse({
      ...values,
      name: values.name.trim(),
      code: values.code.trim().toUpperCase(),
      description: values.description.trim() || null,
    });

    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FormValues;
        if (!fieldErrors[key]) {
          fieldErrors[key] =
            key === "color" ? "Use a hex color like #0d9488." : issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setIsSaving(true);
    try {
      const base = `/api/events/${eventId}/access-levels`;
      const response = await fetch(isEditing ? `${base}/${level.id}` : base, {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error ?? "Unable to save access level.");
      }
      onSaved();
    } catch (saveError) {
      setSubmitError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save access level.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-level-modal-title"
      className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl bg-[#f8f8f8] text-black shadow-2xl"
    >
      <header className="flex items-center justify-between border-b border-black/10 bg-white px-6 py-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-700">
            Access control
          </p>
          <h1
            id="access-level-modal-title"
            className="mt-1 text-xl font-bold text-black"
          >
            {isEditing ? "Edit access level" : "Add access level"}
          </h1>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          aria-label="Close access level form"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white text-2xl text-black transition-colors hover:bg-black hover:text-white disabled:opacity-50"
        >
          <MdClose />
        </button>
      </header>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          {/* Name */}
          <div>
            <label
              htmlFor="level-name"
              className="mb-1.5 block text-sm font-medium"
            >
              Name
            </label>
            <input
              id="level-name"
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              maxLength={100}
              placeholder="e.g. VIP"
              aria-invalid={!!errors.name}
              className={inputClass}
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Code */}
          <div>
            <label
              htmlFor="level-code"
              className="mb-1.5 block text-sm font-medium"
            >
              Code
            </label>
            <input
              id="level-code"
              value={values.code}
              onChange={(e) => update("code", e.target.value.toUpperCase())}
              maxLength={20}
              placeholder="e.g. VIP"
              aria-invalid={!!errors.code}
              className={`${inputClass} font-mono uppercase`}
            />
            <p className="mt-1 text-xs text-black/50">
              Short identifier shown on badges and scans. Max 20 characters.
            </p>
            {errors.code && (
              <p className="mt-1 text-xs text-red-600">{errors.code}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="level-description"
              className="mb-1.5 block text-sm font-medium"
            >
              Description{" "}
              <span className="font-normal text-black/40">(optional)</span>
            </label>
            <textarea
              id="level-description"
              value={values.description}
              onChange={(e) => update("description", e.target.value)}
              rows={3}
              placeholder="Premium guest and hospitality access"
              className="w-full resize-none rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          {/* Color */}
          <div>
            <label
              htmlFor="level-color"
              className="mb-1.5 block text-sm font-medium"
            >
              Color
            </label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Pick a color"
                value={
                  /^#[0-9A-Fa-f]{6}$/.test(values.color)
                    ? values.color
                    : DEFAULT_COLOR
                }
                onChange={(e) => update("color", e.target.value)}
                className="h-10 w-12 cursor-pointer rounded-lg border border-black/15 bg-white p-1"
              />
              <input
                id="level-color"
                value={values.color}
                onChange={(e) => update("color", e.target.value)}
                maxLength={7}
                aria-invalid={!!errors.color}
                className={`${inputClass} w-32 font-mono`}
              />
            </div>
            {errors.color && (
              <p className="mt-1 text-xs text-red-600">{errors.color}</p>
            )}
          </div>

          {/* Active */}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-black/10 bg-white p-4">
            <input
              type="checkbox"
              checked={values.is_active}
              onChange={(e) => update("is_active", e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-teal-600"
            />
            <span>
              <span className="block text-sm font-medium">Active</span>
              <span className="block text-xs text-black/50">
                Inactive levels stay on record but can&apos;t be assigned to new
                guests.
              </span>
            </span>
          </label>

          {submitError && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {submitError}
            </p>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 border-t border-black/10 bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="h-10 cursor-pointer rounded-lg border border-black/15 bg-white px-4 text-sm font-medium text-black transition-colors hover:bg-black/5 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-black px-4 text-sm font-medium text-white transition-colors hover:bg-black/80 disabled:opacity-60"
          >
            {isSaving && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {isEditing ? "Save changes" : "Add level"}
          </button>
        </footer>
      </form>
    </div>
  );
}
