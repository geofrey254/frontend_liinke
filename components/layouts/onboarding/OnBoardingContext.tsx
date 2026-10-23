"use client";
import { createContext, useContext } from "react";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const OnboardingContext = createContext<any>(null);
export function useOnboarding() {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error("OnboardingContext provider is missing");
  return value;
}
