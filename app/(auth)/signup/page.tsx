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

      <form className="space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Full name
          </span>
          <input
            type="text"
            placeholder="Jane Doe"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Work email
          </span>
          <input
            type="email"
            placeholder="jane@company.com"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Password
          </span>
          <input
            type="password"
            placeholder="Create a password"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
          />
        </label>

        <button
          type="submit"
          className="w-full rounded-full bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-black/80"
        >
          Create account
        </button>
      </form>

      <p className="mt-8 text-sm text-black/55">
        Already have an account?{" "}
        <Link href="/login" className="text-teal-600">
          Log in
        </Link>
      </p>
    </div>
  );
}
