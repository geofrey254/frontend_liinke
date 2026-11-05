import { CalendarDays, QrCode, Users, Zap } from "lucide-react";

export const dashboardMetrics = [
  {
    label: "Total check-ins",
    value: "1,248",
    change: "+18.4%",
    description: "vs. previous event day",
    icon: QrCode,
    tone: "bg-teal-50 text-teal-700",
  },
  {
    label: "Registered guests",
    value: "4,820",
    change: "+12.8%",
    description: "across 18 active events",
    icon: Users,
    tone: "bg-blue-50 text-blue-700",
  },
  {
    label: "Live events",
    value: "03",
    change: "On track",
    description: "2,040 guests expected today",
    icon: CalendarDays,
    tone: "bg-amber-50 text-amber-700",
  },
  {
    label: "Team online",
    value: "12/14",
    change: "86%",
    description: "operators available now",
    icon: Zap,
    tone: "bg-violet-50 text-violet-700",
  },
] as const;

export const operationsHealth = [
  ["Check-in stations", "8 of 8 online", "100%", "bg-teal-500"],
  ["Guest list readiness", "4,212 confirmed", "87%", "bg-blue-500"],
  ["Team availability", "12 operators online", "86%", "bg-violet-500"],
] as const;
