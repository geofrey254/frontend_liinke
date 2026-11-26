"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import {
  ApiError,
  checkSlugAvailability,
  createOrganization,
  type OrganizationResponse,
  uploadOrganizationLogo,
} from "./onboardingApi";
import {
  ACCEPTED_LOGO,
  LIMITS,
  MAX_LOGO_MB,
  ORG_TYPES,
  SLUG_MIN,
  SLUG_REGEX,
  STEPS,
  WORKSPACE_HOST,
} from "./onboardingConfig";
import {
  getTimezones,
  isValidWebsite,
  normalizeWebsite,
  slugify,
} from "./onboardingUtils";
import FieldError from "./FieldError";
import OrganizationDetails from "./sections/OrganizationDetails";
import OrganizationType from "./sections/OrganizationType";
import OrganizationSettings from "./sections/OrganizationSettings";
import OnboardingSuccess from "./sections/OnboardingSuccess";
import { OnboardingContext } from "./OnBoardingContext";

type Errors = Partial<
  Record<"name" | "slug" | "type" | "website" | "logo" | "form", string>
>;

type SlugStatus = "idle" | "checking" | "available" | "taken" | "unknown";

const inputBase =
  "w-full rounded-xl border bg-white px-4 py-3 text-[0.95rem] text-black placeholder:text-black/35 outline-none transition-colors focus:border-teal-600 focus:ring-4 focus:ring-teal-600/15";

// Hyphens are allowed while typing but not in the final slug.
const trimTrailingHyphens = (s: string) => s.replace(/-+$/, "");

export default function Onboarding() {
  const [step, setStep] = useState(0);

  // Step 1: organization details
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [slugStatus, setSlugStatus] = useState<SlugStatus>("idle");

  // Step 2: organization type
  const [type, setType] = useState("");

  // Step 3: optional settings
  const [timezone, setTimezone] = useState("UTC");
  const [detectedTz, setDetectedTz] = useState("UTC");
  const [website, setWebsite] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  // Submission state
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [created, setCreated] = useState<OrganizationResponse | null>(null);
  const [logoFailed, setLogoFailed] = useState(false);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const isFirstRender = useRef(true);

  const timezones = useMemo(() => getTimezones(detectedTz), [detectedTz]);

  const selectedType = ORG_TYPES.find((t) => t.id === type);
  const hasOptionalData = Boolean(website.trim() || logoFile);
  const isLastStep = step === STEPS.length - 1;

  /* -------------------------------- Effects ------------------------------- */

  // Detect the timezone after mount to avoid a hydration mismatch.
  // Detect the timezone after mount to avoid a hydration mismatch.
  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (tz) {
        queueMicrotask(() => {
          setDetectedTz(tz);
          setTimezone(tz);
        });
      }
    } catch {
      // Fall back to UTC
    }
  }, []);

  // Move focus to the heading on step changes, but not on the initial load
  // (otherwise the page steals focus as soon as it renders).
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, done]);

  // Release the previous blob URL whenever the preview changes or unmounts.
  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
    };
  }, [logoPreview]);

  // Debounced slug availability check.
  useEffect(() => {
    const clean = trimTrailingHyphens(slug);

    if (clean.length < SLUG_MIN || !SLUG_REGEX.test(clean)) {
      queueMicrotask(() => setSlugStatus("idle"));
      return;
    }

    const controller = new AbortController();
    queueMicrotask(() => setSlugStatus("checking"));

    const timer = setTimeout(async () => {
      try {
        const available = await checkSlugAvailability(clean, controller.signal);
        // The request may resolve after the slug has already changed.
        if (controller.signal.aborted) return;
        setSlugStatus(available ? "available" : "taken");
      } catch {
        if (!controller.signal.aborted) setSlugStatus("unknown");
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [slug]);

  /* ------------------------------- Handlers ------------------------------- */

  function clearError(key: keyof Errors) {
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }

  function handleNameChange(value: string) {
    setName(value);
    clearError("name");

    // Keep the slug in sync until the user edits it themselves.
    if (!slugTouched) {
      setSlug(slugify(value));
      clearError("slug");
    }
  }

  function handleSlugChange(value: string) {
    // Clearing the field hands control back to the name-derived slug.
    setSlugTouched(value !== "");
    setSlug(slugify(value, false));
    clearError("slug");
  }

  function handleFile(file?: File | null) {
    if (!file) return;

    let error: string | null = null;

    if (!ACCEPTED_LOGO.includes(file.type)) {
      error = "Upload a PNG, JPG, SVG or WebP image.";
    } else if (file.size > MAX_LOGO_MB * 1024 * 1024) {
      error = `That file is too large. Keep it under ${MAX_LOGO_MB} MB.`;
    }

    if (error) {
      setErrors((prev) => ({ ...prev, logo: error }));
      // Reset the input so picking the same file again still fires onChange.
      if (fileRef.current) fileRef.current.value = "";
      return;
    }

    clearError("logo");
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function removeLogo() {
    setLogoFile(null);
    setLogoPreview(null);
    clearError("logo");
    if (fileRef.current) fileRef.current.value = "";
  }

  function validateStep() {
    const next: Errors = {};
    const cleanSlug = trimTrailingHyphens(slug);

    if (step === 0) {
      if (name.trim().length < 2) {
        next.name = "Enter your organization's name (at least 2 characters).";
      }

      if (!cleanSlug) {
        next.slug = "Choose a workspace URL.";
      } else if (cleanSlug.length < SLUG_MIN || !SLUG_REGEX.test(cleanSlug)) {
        next.slug = `Use at least ${SLUG_MIN} letters, numbers or hyphens.`;
      } else if (slugStatus === "taken") {
        next.slug = "That URL is taken. Try another.";
      }
    }

    if (step === 1 && !type) {
      next.type = "Choose the option that fits best.";
    }

    if (step === 2 && !isValidWebsite(website)) {
      next.website = "Enter a valid website, like example.com.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || !validateStep()) return;

    if (!isLastStep) {
      setSlug(trimTrailingHyphens);
      setStep((s) => s + 1);
      return;
    }

    setSubmitting(true);
    setLogoFailed(false);

    try {
      let org = await createOrganization({
        name: name.trim(),
        slug: trimTrailingHyphens(slug),
        category: type || null,
        website_url: website ? `https://${normalizeWebsite(website)}` : null,
        timezone,
      });

      // The logo uploads separately, so a failure here shouldn't undo onboarding.
      if (logoFile) {
        try {
          org = await uploadOrganizationLogo(org.id, logoFile);
        } catch {
          setLogoFailed(true);
        }
      }

      setCreated(org);
      setDone(true);
    } catch (err) {
      if (err instanceof ApiError && err.code === "SLUG_TAKEN") {
        // Someone claimed the slug between our check and the submit.
        setStep(0);
        setSlugStatus("taken");
        setErrors({ slug: "That URL was just taken. Try another." });
      } else {
        setErrors({
          form:
            err instanceof ApiError
              ? err.message
              : "We couldn't create your workspace. Check your connection and try again.",
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  function goBack() {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  }

  // Everything the section components read from context.
  const contextValue = {
    step,
    STEPS,
    goBack,
    setSlug,
    headingRef,
    name,
    slug,
    handleNameChange,
    handleSlugChange,
    LIMITS,
    errors,
    slugStatus,
    WORKSPACE_HOST,
    ORG_TYPES,
    type,
    setType,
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
    isLastStep,
    hasOptionalData,
    submitting,
    handleSubmit,
    created,
    selectedType,
    logoFailed,
    setErrors,
    setStep,
    setSubmitting,
    setLogoFailed,
    setCreated,
    done,
  };

  return (
    <OnboardingContext.Provider value={contextValue}>
      {done ? (
        <OnboardingSuccess />
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col">
          {/* Progress */}
          <div className="mb-8">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium text-black/55">
                Step {step + 1} of {STEPS.length}
              </span>

              {step > 0 && (
                <button
                  type="button"
                  onClick={goBack}
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 rounded-md font-medium text-black/55 transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50"
                >
                  <FiArrowLeft aria-hidden />
                  Back
                </button>
              )}
            </div>

            <div
              className="flex gap-2"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              aria-valuenow={step + 1}
              aria-label="Onboarding progress"
            >
              {STEPS.map((s, i) => (
                <div
                  key={s.title}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                    i <= step ? "bg-teal-600" : "bg-black/10"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Heading */}
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold tracking-tight text-black outline-none"
          >
            {STEPS[step].title}
          </h2>

          <p className="mt-2 mb-6 text-[0.95rem] leading-relaxed text-black/55">
            {STEPS[step].hint}
          </p>

          {/* Each section renders itself based on the current step */}
          <OrganizationDetails />
          <OrganizationType />
          <OrganizationSettings />

          {/* Server-level error */}
          <div className="min-h-6">
            <FieldError id="form-error" message={errors.form} />
          </div>

          {/* Actions */}
          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
            {isLastStep && !hasOptionalData && (
              <button
                type="submit"
                disabled={submitting}
                className="rounded-xl px-5 py-3 text-[0.95rem] font-semibold text-black/60 transition-colors hover:bg-black/5 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-50"
              >
                Skip for now
              </button>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting
                ? "Creating workspace…"
                : isLastStep
                  ? "Create workspace"
                  : "Continue"}

              {!submitting && !isLastStep && <FiArrowRight aria-hidden />}
            </button>
          </div>
        </form>
      )}
    </OnboardingContext.Provider>
  );
}
