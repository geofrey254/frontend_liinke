export const events = [
  {
    name: "TechSummit Global 2026",
    date: "Jun 15–16",
    guests: 1500,
    status: "live",
  },
  {
    name: "University Graduation",
    date: "Jun 20",
    guests: 4200,
    status: "upcoming",
  },
  {
    name: "Investor Day Q2",
    date: "Jun 28",
    guests: 340,
    status: "upcoming",
  },
];

export const recentActivity = [
  { name: "Dr. Sarah Chen", cat: "Delegate", gate: "A", time: "10:24" },
  { name: "Amara Osei", cat: "VIP", gate: "A", time: "10:21" },
  { name: "James Liu", cat: "Media", gate: "B", time: "10:18" },
  { name: "Priya Nair", cat: "Speaker", gate: "A", time: "10:15" },
];

export const roles = ["VIP", "Delegate", "Media", "Speaker", "Staff", "Vendor"];

export const zones = [
  "Main Hall",
  "VIP Lounge",
  "Media Room",
  "Backstage",
  "Restricted",
];

export const matrix: Record<string, string[]> = {
  VIP: ["Main Hall", "VIP Lounge"],
  Delegate: ["Main Hall"],
  Media: ["Main Hall", "Media Room"],
  Speaker: ["Main Hall", "VIP Lounge", "Backstage"],
  Staff: ["Main Hall", "VIP Lounge", "Media Room", "Backstage", "Restricted"],
  Vendor: ["Main Hall"],
};

export const guests = [
  {
    name: "Dr. Sarah Chen",
    cat: "Delegate",
    email: "s.chen@uni.edu",
    status: "sent",
  },
  {
    name: "Amara Osei",
    cat: "VIP",
    email: "aosei@corp.com",
    status: "opened",
  },
  {
    name: "James Liu",
    cat: "Media",
    email: "jliu@press.net",
    status: "sent",
  },
  {
    name: "Priya Nair",
    cat: "Speaker",
    email: "pnair@conf.org",
    status: "pending",
  },
  {
    name: "Ahmad Karimi",
    cat: "Staff",
    email: "akarimi@ops.co",
    status: "sent",
  },
];

export const recentScans = [
  { name: "Marcus Webb", cat: "Delegate", time: "10:31 AM", ok: true },
  { name: "Lena Brandt", cat: "Media", time: "10:30 AM", ok: true },
  { name: "Unknown — ID 4829", cat: "—", time: "10:29 AM", ok: false },
  { name: "Carlos Mendez", cat: "VIP", time: "10:28 AM", ok: true },
];

export const weekBars = [62, 78, 95, 84, 70, 45, 28];
export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const reports = [
  { name: "Attendance Summary", date: "Jun 16", type: "PDF" },
  { name: "Gate Performance", date: "Jun 16", type: "CSV" },
  { name: "VIP Access Log", date: "Jun 16", type: "PDF" },
  { name: "No-Show Analysis", date: "Jun 15", type: "PDF" },
];
