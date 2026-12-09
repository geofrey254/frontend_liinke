import { CheckCircle2, X, XCircle } from "lucide-react";

export function FeedbackBanner({
  tone,
  message,
  onDismiss,
}: {
  tone: "success" | "error";
  message: string;
  onDismiss: () => void;
}) {
  const ok = tone === "success";
  const Icon = ok ? CheckCircle2 : XCircle;
  return (
    <div
      role={ok ? "status" : "alert"}
      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm ${
        ok
          ? "border-teal-600/60 bg-teal-50 text-teal-900"
          : "border-red-400/60 bg-red-50 text-red-800"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full hover:bg-black/10"
      >
        <X className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
