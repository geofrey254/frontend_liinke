import OnboardShell from "@/components/layouts/onboarding/OnboardShell";

export default function OnboardingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <OnboardShell>{children}</OnboardShell>;
}
