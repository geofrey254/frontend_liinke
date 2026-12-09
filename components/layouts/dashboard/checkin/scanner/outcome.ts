import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import type { Outcome } from "./types";

export const OUTCOME: Record<
  Outcome,
  {
    title: string;
    short: string;
    box: string;
    ring: string;
    dot: string;
    Icon: React.ElementType;
  }
> = {
  accepted: {
    title: "Entry approved",
    short: "Approved",
    box: "bg-teal-600 text-white",
    ring: "ring-teal-400",
    dot: "bg-teal-500",
    Icon: CheckCircle2,
  },
  duplicate: {
    title: "Already checked in today",
    short: "Duplicate",
    box: "bg-amber-400 text-black",
    ring: "ring-amber-400",
    dot: "bg-amber-400",
    Icon: AlertCircle,
  },
  rejected: {
    title: "Entry rejected",
    short: "Rejected",
    box: "bg-red-600 text-white",
    ring: "ring-red-500",
    dot: "bg-red-500",
    Icon: XCircle,
  },
};
