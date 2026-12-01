import OrganizationLogoSettings from "@/components/layouts/dashboard/OrganizationLogoSettings";

export default function SettingsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <header>
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-600">
          Workspace
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight text-black">
          Settings
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-black/55">
          Manage your organization profile and workspace branding.
        </p>
      </header>
      <OrganizationLogoSettings />
    </div>
  );
}
