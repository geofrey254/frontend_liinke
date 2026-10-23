import Onboarding from "@/components/layouts/onboarding/Onboarding";
import Link from "next/link";

export default function OnboardingPage() {
  return (
    <div>
      <Onboarding />

      <p className="mt-8 border-t border-black/10 pt-6 text-center text-sm text-black/55">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded font-semibold text-teal-600 underline-offset-4 transition-colors hover:text-teal-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
