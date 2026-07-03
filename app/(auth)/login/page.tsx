import Link from "next/link";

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

      <form className="space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Email
          </span>
          <input
            type="email"
            placeholder="you@company.com"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Password
          </span>
          <input
            type="password"
            placeholder="••••••••"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
          />
        </label>

        <div className="flex items-center justify-between gap-3">
          <Link href="/forgot-password" className="text-sm text-teal-600">
            Forgot password?
          </Link>
          <button
            type="submit"
            className="rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Log in
          </button>
        </div>
      </form>

      <p className="mt-8 text-sm text-black/55">
        New to Liinke?{" "}
        <Link href="/signup" className="text-teal-600">
          Create an account
        </Link>
      </p>
    </div>
  );
}
