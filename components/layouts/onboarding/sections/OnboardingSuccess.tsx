"use client";
import Link from "next/link";
import { FiAlertCircle, FiArrowRight, FiCheck } from "react-icons/fi";
import { useOnboarding } from "../OnBoardingContext";
import Image from "next/image";

export default function OnboardingSuccess() {
  const {
    headingRef,
    logoPreview,
    created,
    slug,
    name,
    selectedType,
    WORKSPACE_HOST,
    logoFailed,
  } = useOnboarding();
  const displayLogo = logoPreview ?? created?.logo_url ?? null;
  const displaySlug = created?.slug ?? slug;
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-teal-600 text-white">
        <FiCheck className="h-8 w-8" aria-hidden />
      </div>

      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-2xl font-bold tracking-tight text-black outline-none"
      >
        Your workspace is ready
      </h2>

      <p className="mt-2 max-w-80 text-[0.95rem] leading-relaxed text-black/55">
        You can now import guests, issue passes and set up your first event.
      </p>

      <div className="mt-8 flex w-full items-center gap-4 rounded-2xl border border-black/10 bg-[#f8f8f8] p-4 text-left">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-black/10 bg-white">
          {displayLogo ? (
            <Image
              src={displayLogo}
              alt=""
              className="h-full w-full object-contain p-1"
              width={48}
              height={48}
            />
          ) : (
            <span className="text-lg font-bold text-teal-600">
              {name.trim().charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0">
          <p className="truncate font-semibold text-black">{name.trim()}</p>

          <p className="truncate text-sm text-black/55">
            {WORKSPACE_HOST}/{displaySlug}
            {selectedType && ` · ${selectedType.label}`}
          </p>
        </div>
      </div>

      {logoFailed && (
        <p
          role="status"
          className="mt-4 flex items-start gap-2 text-left text-sm text-black/65"
        >
          <FiAlertCircle
            className="mt-0.5 shrink-0 text-teal-600"
            aria-hidden
          />
          We couldn{"'"}t upload your logo. You can add it later in your
          workspace settings.
        </p>
      )}

      <Link
        href={`/${displaySlug}/dashboard`}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-3 text-[0.95rem] font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
      >
        Go to dashboard
        <FiArrowRight aria-hidden />
      </Link>
    </div>
  );
}
