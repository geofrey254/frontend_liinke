import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div>
      <div className="mb-8">
        <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-3">
          Reset password
        </p>
        <h2 className="text-[clamp(2rem,4vw,2.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-black mb-3">
          Recover access to your workspace.
        </h2>
        <p className="text-sm leading-[1.7] text-black/55">
          We’ll send a reset link to your work email.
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

        <button
          type="submit"
          className="w-full rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700"
        >
          Send reset link
        </button>
      </form>

      <p className="mt-8 text-sm text-black/55">
        Remembered your password?{" "}
        <Link href="/login" className="text-teal-600">
          Back to login
        </Link>
      </p>
    </div>
  );
}
