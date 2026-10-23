"use client";
import { useOnboarding } from "../OnBoardingContext";
import FieldError from "../FieldError";
import { FiCheck } from "react-icons/fi";

export default function OrganizationType() {
  const { step, errors, ORG_TYPES, type, setType, clearError } =
    useOnboarding();
  return (
    <>
      {step === 1 && (
        <fieldset aria-describedby={errors.type ? "type-error" : undefined}>
          <legend className="sr-only">Organization type</legend>

          <div className="grid gap-3 sm:grid-cols-2">
            {ORG_TYPES.map(
              ({
                id,
                label,
                description,
                icon: Icon,
              }: {
                id: string;
                label: string;
                description: string;
                icon: React.ComponentType<{
                  className?: string;
                  "aria-hidden"?: boolean;
                }>;
              }) => {
                const selected = type === id;

                return (
                  <label key={id} className="relative block cursor-pointer">
                    <input
                      type="radio"
                      name="org-type"
                      value={id}
                      checked={selected}
                      onChange={() => {
                        setType(id);

                        clearError("type");
                      }}
                      aria-checked={selected}
                      className="peer sr-only"
                    />

                    <div className="flex h-full flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 transition-colors hover:border-black/25 peer-checked:border-teal-600 peer-checked:bg-teal-600/5 peer-focus-visible:ring-4 peer-focus-visible:ring-teal-600/20">
                      <div className="flex items-start justify-between">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                            selected
                              ? "bg-teal-600 text-white"
                              : "bg-[#f8f8f8] text-black/70"
                          }`}
                        >
                          <Icon className="h-4.5 w-4.5" aria-hidden />
                        </span>

                        <span
                          aria-hidden
                          className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? "border-teal-600 bg-teal-600 text-white"
                              : "border-black/20 bg-white text-transparent"
                          }`}
                        >
                          <FiCheck className="h-3 w-3" />
                        </span>
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-black">
                          {label}
                        </p>

                        <p className="mt-0.5 text-[0.8rem] leading-snug text-black/55">
                          {description}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              },
            )}
          </div>

          <FieldError id="type-error" message={errors.type} />
        </fieldset>
      )}
    </>
  );
}
