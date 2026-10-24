import { create } from "zustand";
import type { SignUpFormData } from "@/lib/schemas/signup-schema";

type SignUpState = {
  loading: boolean;
  error: string | null;
  success: string | null;
  signUp: (data: SignUpFormData) => Promise<boolean>;
  reset: () => void;
};

export const useSignUpStore = create<SignUpState>((set) => ({
  loading: false,
  success: null,
  error: null,

  signUp: async (data) => {
    set({ loading: true, error: null, success: null });

    try {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { confirmPassword, ...payload } = data;

      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await response.text();

      let result: {
        message?: string;
        error?: string;
        detail?: string;
      } = {};

      if (text.trim()) {
        try {
          result = JSON.parse(text);
        } catch {
          throw new Error(
            response.ok
              ? "Received an invalid response from the server."
              : text,
          );
        }
      }

      if (!response.ok) {
        throw new Error(
          result.error ??
            result.detail ??
            result.message ??
            "Sign-up failed. Please try again.",
        );
      }

      set({
        success: result.message ?? "Account created successfully.",
      });

      return true;
    } catch (error) {
      set({
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });

      return false;
    } finally {
      set({ loading: false });
    }
  },

  reset: () => set({ loading: false, error: null, success: null }),
}));
