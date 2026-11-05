"use client";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

type SignInFormProps = {
  callbackUrl?: string;
};

export default function SignInForm({
  callbackUrl = "/select-organization",
}: SignInFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(event.currentTarget);

    try {
      const result = await signIn("credentials", {
        redirect: false,
        callbackUrl,
        email: formData.get("email") as string,
        password: formData.get("password") as string,
      });

      if (result?.error) {
        setError(result.error);
      }

      if (result?.ok && result.url) {
        window.location.href = result.url;
        return;
      }

      setError("Unable to sign in. Please try again.");
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {" "}
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Email
          </span>
          <input
            type="email"
            name="email"
            id="email"
            required
            autoComplete="email"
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
            name="password"
            id="password"
            required
            autoComplete="current-password"
            placeholder="••••••••"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
          />
        </label>

        {error && <p className="text-red-600">{error}</p>}

        <div className="flex items-center justify-between gap-3">
          <Link href="/forgot-password" className="text-sm text-teal-600">
            Forgot password?
          </Link>
          <button
            type="submit"
            disabled={loading}
            value="Sign In"
            className="rounded-full bg-teal-600 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-700"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </div>
      </form>
    </div>
  );
}
