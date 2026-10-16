import Link from "next/link";
import SignInForm from "@/components/forms/SignInForm";

export default function LoginPage() {
  return (
    <div>
      <div className="mb-8">
        <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-3">
          Sign in
        </p>
        <h2 className="text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black mb-3">
          Welcome back.
        </h2>
        <p className="text-sm leading-[1.7] text-black/55">
          Log in to manage events, guests, scans, and reporting.
        </p>
      </div>
      <SignInForm />

      <p className="mt-8 text-sm text-black/55">
        New to Liinke?{" "}
        <Link href="/signup" className="text-teal-600">
          Create an account
        </Link>
      </p>
    </div>
  );
}
