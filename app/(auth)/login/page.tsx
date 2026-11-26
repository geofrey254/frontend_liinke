import Link from "next/link";
import SignInForm from "@/components/forms/SignInForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const params = await searchParams;
  const requested = params.callbackUrl ?? "/select-organization";
  const callbackUrl =
    requested.startsWith("/") && !requested.startsWith("//")
      ? requested
      : "/select-organization";

  return (
    <div>
      <div className="mb-8">
        <p className="mb-3 text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase">
          Sign in
        </p>
        <h2 className="mb-3 text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black">
          Welcome back.
        </h2>
        <p className="text-sm leading-[1.7] text-black/55">
          Log in to manage events, guests, scans, and reporting.
        </p>
      </div>
      <SignInForm callbackUrl={callbackUrl} />
      <p className="mt-8 text-sm text-black/55">
        New to Liinke?{" "}
        <Link
          href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`}
          className="text-teal-600"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
