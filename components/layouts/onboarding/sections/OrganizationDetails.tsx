"use client";
import { useOnboarding } from "../OnBoardingContext";
import FieldError from "../FieldError";
import { FiAlertCircle, FiCheck } from "react-icons/fi";

export default function OrganizationDetails() {
  const {
    step,
    setSlug,
    name,
    slug,
    handleNameChange,
    handleSlugChange,
    LIMITS,
    errors,
    slugStatus,
    WORKSPACE_HOST,
    inputBase,
  } = useOnboarding();
  return (
    <>
      {step === 0 && (
        <div className="flex flex-col gap-5">
          <div>
            <label
              htmlFor="org-name"
              className="mb-2 block text-sm font-semibold text-black"
            >
              Organization name
            </label>

            <input
              id="org-name"
              type="text"
              autoFocus
              autoComplete="organization"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. University of Nairobi"
              maxLength={LIMITS.name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={`${inputBase} ${
                errors.name ? "border-red-500" : "border-black/15"
              }`}
            />

            <FieldError id="name-error" message={errors.name} />
          </div>

          <div>
            <label
              htmlFor="org-slug"
              className="mb-2 block text-sm font-semibold text-black"
            >
              Workspace URL
            </label>

            <div
              className={`flex items-center overflow-hidden rounded-xl border bg-white transition-colors focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/15 ${
                errors.slug ? "border-red-500" : "border-black/15"
              }`}
            >
              <span className="select-none border-r border-black/10 bg-[#f8f8f8] px-3.5 py-3 text-[0.95rem] text-black/45">
                {WORKSPACE_HOST}/
              </span>

              <input
                id="org-slug"
                type="text"
                value={slug}
                onChange={(e) => handleSlugChange(e.target.value)}
                onBlur={() => setSlug((s: string) => s.replace(/-+$/, ""))}
                placeholder="your-organization"
                maxLength={LIMITS.slug}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                aria-invalid={Boolean(errors.slug)}
                aria-describedby="slug-help"
                className="w-full bg-transparent px-3.5 py-3 text-[0.95rem] text-black outline-none placeholder:text-black/35"
              />
            </div>

            <div id="slug-help" className="mt-2 min-h-5 text-sm">
              {errors.slug ? (
                <FieldError id="slug-error" message={errors.slug} />
              ) : slugStatus === "checking" ? (
                <p className="text-black/50">Checking availability…</p>
              ) : slugStatus === "available" ? (
                <p className="flex items-center gap-1.5 font-medium text-teal-600">
                  <FiCheck aria-hidden /> Available
                </p>
              ) : slugStatus === "taken" ? (
                <p className="flex items-center gap-2 text-red-600">
                  <FiAlertCircle className="shrink-0" aria-hidden />
                  That URL is taken. Try another.
                </p>
              ) : slugStatus === "unknown" ? (
                <p className="text-amber-700">
                  We couldn&apos;t verify this URL right now. You can continue;
                  we&apos;ll check again when you create your workspace.
                </p>
              ) : (
                <p className="text-black/50">
                  Letters, numbers and hyphens only. You can edit it.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
