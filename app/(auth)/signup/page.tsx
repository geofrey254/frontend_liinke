import SignUpForm from "@/components/forms/SignUpForm";
import Link from "next/link";

export default function SignupPage() {
  return (
    <div>
      <div className="mb-8">
        <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-3">
          Create account
        </p>
        <h2 className="text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black mb-3">
          Start your Liinke workspace.
        </h2>
        <p className="text-sm leading-[1.7] text-black/55">
          Set up your team, build your first event, and invite operators.
        </p>
      </div>

      <SignUpForm />

      <p className="mt-8 text-sm text-black/55">
        Already have an account?{" "}
        <Link href="/login" className="text-teal-600">
          Log in
        </Link>
      </p>
    </div>
  );
}
