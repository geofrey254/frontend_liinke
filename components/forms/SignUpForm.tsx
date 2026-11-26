"use client";

import { useState } from "react";
import {
  SignUpFormSchema,
  type SignUpFormData,
} from "@/lib/schemas/signup-schema";
import { useSignUpStore } from "@/store/signup-store";
import { useRouter } from "next/navigation";

type SignUpFormProps = { callbackUrl?: string };

export default function SignUpForm({
  callbackUrl = "/select-organization",
}: SignUpFormProps) {
  const router = useRouter();
  const { signUp, loading, error } = useSignUpStore();
  const [formData, setFormData] = useState<SignUpFormData>({
    full_name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState<
    Partial<Record<keyof SignUpFormData, string>>
  >({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = SignUpFormSchema.safeParse(formData);

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof SignUpFormData, string>> = {};

      for (const issue of result.error.issues) {
        const fieldName = issue.path[0] as keyof SignUpFormData;
        fieldErrors[fieldName] = issue.message;
      }

      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    const successful = await signUp(formData);

    if (successful) {
      router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
    }
  };

  return (
    <div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Full name
          </span>
          <input
            type="text"
            placeholder="Jane Doe"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
            name="full_name"
            value={formData.full_name}
            onChange={handleChange}
          />
          {errors.full_name && (
            <p className="text-red-600">{errors.full_name}</p>
          )}
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Work email
          </span>
          <input
            type="email"
            placeholder="jane@company.com"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />
          {errors.email && <p className="text-red-600">{errors.email}</p>}
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Password
          </span>
          <input
            type="password"
            placeholder="Create a password"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
            name="password"
            value={formData.password}
            onChange={handleChange}
          />
          {errors.password && <p className="text-red-600">{errors.password}</p>}
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-black/70">
            Confirm password
          </span>
          <input
            type="password"
            placeholder="Confirm your password"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-teal-600"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
          />
          {errors.confirmPassword && (
            <p className="text-red-600">{errors.confirmPassword}</p>
          )}
        </label>
        {error && <p className="text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-black/80"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>
    </div>
  );
}
