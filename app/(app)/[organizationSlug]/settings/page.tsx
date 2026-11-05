export default function SettingsPage() {
  return (
    <div className="rounded-[24px] border border-black/10 bg-white p-6 shadow-sm">
      <p className="text-[0.72rem] font-bold tracking-widest text-teal-600 uppercase mb-3">
        Settings
      </p>
      <h2 className="text-2xl font-extrabold tracking-[-0.03em] text-black">
        Workspace settings scaffold.
      </h2>
      <p className="mt-3 max-w-170 text-sm leading-[1.7] text-black/55">
        This is where organization details, roles, team permissions, and billing
        preferences can be configured.
      </p>
    </div>
  );
}
