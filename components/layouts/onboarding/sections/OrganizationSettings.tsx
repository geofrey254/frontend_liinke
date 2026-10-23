"use client";
import { useOnboarding } from "../OnBoardingContext";
import FieldError from "../FieldError";
import {
  FiChevronDown,
  FiRefreshCw,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";
import Image from "next/image";

export default function OrganizationSettings() {
  const {
    step,
    LIMITS,
    errors,
    clearError,
    timezone,
    setTimezone,
    timezones,
    website,
    setWebsite,
    normalizeWebsite,
    logoPreview,
    logoFile,
    fileRef,
    ACCEPTED_LOGO,
    handleFile,
    removeLogo,
    dragging,
    setDragging,
    MAX_LOGO_MB,
    inputBase,
  } = useOnboarding();
  return (
    <>
      {/* Step 3: timezone + website + logo */}

      {step === 2 && (
        <div className="flex flex-col gap-6">
          <div>
            <label
              htmlFor="org-timezone"
              className="mb-2 block text-sm font-semibold text-black"
            >
              Timezone
            </label>

            <div className="relative">
              <select
                id="org-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className={`${inputBase} appearance-none border-black/15 pr-11`}
              >
                {timezones.map((tz: string) => (
                  <option key={tz} value={tz}>
                    {tz.replace(/\_/g, " ")}
                  </option>
                ))}
              </select>

              <FiChevronDown
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-black/45"
              />
            </div>

            <p className="mt-2 text-sm text-black/50">
              Used for event times, reminders and attendance reports.
            </p>
          </div>

          <div>
            <label
              htmlFor="org-website"
              className="mb-2 flex items-baseline justify-between text-sm font-semibold text-black"
            >
              Website
              <span className="text-xs font-normal text-black/45">
                Optional
              </span>
            </label>

            <div
              className={`flex items-center overflow-hidden rounded-xl border bg-white transition-colors focus-within:border-teal-600 focus-within:ring-4 focus-within:ring-teal-600/15 ${
                errors.website ? "border-red-500" : "border-black/15"
              }`}
            >
              <span className="select-none border-r border-black/10 bg-[#f8f8f8] px-3.5 py-3 text-[0.95rem] text-black/45">
                https\://
              </span>

              <input
                id="org-website"
                type="text"
                inputMode="url"
                autoComplete="url"
                value={website}
                onChange={(e) => {
                  setWebsite(normalizeWebsite(e.target.value));

                  clearError("website");
                }}
                maxLength={LIMITS.website - 8}
                placeholder="yourorganization.com"
                aria-invalid={Boolean(errors.website)}
                aria-describedby={errors.website ? "website-error" : undefined}
                className="w-full bg-transparent px-3.5 py-3 text-[0.95rem] text-black outline-none placeholder:text-black/35"
              />
            </div>

            <FieldError id="website-error" message={errors.website} />
          </div>

          <div>
            <p className="mb-2 flex items-baseline justify-between text-sm font-semibold text-black">
              Logo
              <span className="text-xs font-normal text-black/45">
                Optional
              </span>
            </p>

            <input
              ref={fileRef}
              id="org-logo"
              type="file"
              accept={ACCEPTED_LOGO.join(",")}
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="sr-only"
            />

            {logoPreview ? (
              <div className="flex items-center gap-4 rounded-2xl border border-black/10 bg-white p-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-[#f8f8f8]">
                  <Image
                    src={logoPreview}
                    alt="Logo preview"
                    className="h-full w-full object-contain p-1.5"
                    width={64}
                    height={64}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-black">
                    {logoFile?.name}
                  </p>

                  <p className="text-xs text-black/50">
                    {logoFile ? (logoFile.size / 1024).toFixed(0) : 0} KB
                  </p>
                </div>

                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    aria-label="Replace logo"
                    className="rounded-lg p-2 text-black/55 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-teal-600"
                  >
                    <FiRefreshCw aria-hidden />
                  </button>

                  <button
                    type="button"
                    onClick={removeLogo}
                    aria-label="Remove logo"
                    className="rounded-lg p-2 text-black/55 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-600"
                  >
                    <FiTrash2 aria-hidden />
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="org-logo"
                onDragOver={(e) => {
                  e.preventDefault();

                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();

                  setDragging(false);

                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors focus-within:ring-4 focus-within:ring-teal-600/15 ${
                  dragging
                    ? "border-teal-600 bg-teal-600/5"
                    : "border-black/15 bg-white hover:border-black/30"
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f8f8f8] text-teal-600">
                  <FiUploadCloud className="h-5 w-5" aria-hidden />
                </span>

                <span className="text-sm font-semibold text-black">
                  Drop your logo here, or{" "}
                  <span className="text-teal-600 underline underline-offset-2">
                    browse
                  </span>
                </span>

                <span className="text-xs text-black/50">
                  PNG, JPG, SVG or WebP, up to {MAX_LOGO_MB} MB
                </span>
              </label>
            )}

            <FieldError id="logo-error" message={errors.logo} />
          </div>
        </div>
      )}
    </>
  );
}
