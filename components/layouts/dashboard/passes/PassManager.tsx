"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Download, Mail, RefreshCw, Ticket, QrCode, Save, WandSparkles, Search } from "lucide-react";
import { toast } from "sonner";

type EventItem = { id: number; name: string; status: string; start_at?: string | null; venue_name?: string | null };
type PassItem = { id: number; code: string; status: string; delivery_status: string; guest_id: number; guest_name: string; email?: string | null; issued_at: string };
type PassField = "event" | "date" | "venue" | "access" | "code";
type Template = { design: "professional" | "creative"; orientation: "portrait" | "landscape"; config: { title?: string; backgroundColor?: string; textColor?: string; accentColor?: string; visibleFields?: PassField[]; customFieldKeys?: string[] }; version: number; availableCustomFields?: { field_key: string; label: string }[] };
const defaultTemplate: Template = { design: "professional", orientation: "portrait", config: { backgroundColor: "#FFFFFF", textColor: "#172322", accentColor: "#0F766E", visibleFields: ["event", "date", "venue", "access", "code"], customFieldKeys: [] }, version: 1, availableCustomFields: [] };

export default function PassManager() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventId, setEventId] = useState("");
  const [passes, setPasses] = useState<PassItem[]>([]);
  const [template, setTemplate] = useState<Template>(defaultTemplate);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState("");
  const selectedEvent = events.find((event) => String(event.id) === eventId);
  const api = useCallback(async (path: string, init?: RequestInit) => {
    const response = await fetch(`/api/pass-manager/${path}`, { ...init, headers: { ...(init?.body ? { "Content-Type": "application/json" } : {}), ...init?.headers } });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new Error(data?.error ?? "Request failed");
    return data;
  }, []);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/events", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error ?? "Could not load events");
      setEvents(data);
      if (data.length) setEventId((current: string) => current || String(data[0].id));
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load events"); }
    finally { setLoading(false); }
  }, []);

  const loadEventData = useCallback(async () => {
    if (!eventId) return;
    try {
      const [items, saved] = await Promise.all([api(`events/${eventId}/passes`), api(`events/${eventId}/pass-template`)]);
      setPasses(items);
      setTemplate(saved);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not load passes"); }
  }, [api, eventId]);

  useEffect(() => { void loadEvents(); }, [loadEvents]);
  useEffect(() => { void loadEventData(); }, [loadEventData]);

  const updateConfig = (key: keyof Template["config"], value: string | string[]) => setTemplate((current) => ({ ...current, config: { ...current.config, [key]: value } as Template["config"] }));
  const saveTemplate = async () => {
    setBusy(true);
    try { const saved = await api(`events/${eventId}/pass-template`, { method: "PUT", body: JSON.stringify(template) }); setTemplate(saved); toast.success("Pass design saved"); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not save design"); }
    finally { setBusy(false); }
  };
  const generate = async () => {
    setBusy(true);
    try { const result = await api(`events/${eventId}/passes/generate`, { method: "POST", body: JSON.stringify({}) }); toast.success(`${result.generated} passes generated${result.already_issued ? ` · ${result.already_issued} already existed` : ""}`); await loadEventData(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not generate passes"); }
    finally { setBusy(false); }
  };
  const resend = async (passId: number) => {
    try { await api(`passes/${passId}/resend`, { method: "POST" }); toast.success("Pass email resent"); await loadEventData(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not resend pass"); }
  };
  const revoke = async (passId: number) => {
    if (!window.confirm("Revoke this pass? Its QR credential and download link will stop working.")) return;
    try { await api(`passes/${passId}/revoke`, { method: "POST" }); toast.success("Pass revoked"); await loadEventData(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not revoke pass"); }
  };
  const sendAll = async () => {
    setBusy(true);
    try { const result = await api(`events/${eventId}/passes/send`, { method: "POST" }); toast.success(`${result.sent} emails sent · ${result.failed} failed · ${result.skipped} skipped`); await loadEventData(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Could not send passes"); }
    finally { setBusy(false); }
  };
  const downloadZip = async () => {
    setBusy(true);
    try {
      const response = await fetch(`/api/events/${eventId}/passes/bulk-download`, { method: "POST" });
      if (!response.ok) { const data = await response.json().catch(() => null); throw new Error(data?.error ?? "Could not create ZIP"); }
      const blob = await response.blob(); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = `event-${eventId}-passes.zip`; link.click(); URL.revokeObjectURL(url); toast.success("Pass ZIP downloaded");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Could not download passes"); }
    finally { setBusy(false); }
  };
  const filtered = useMemo(() => passes.filter((item) => `${item.guest_name} ${item.code} ${item.email ?? ""}`.toLowerCase().includes(search.toLowerCase())), [passes, search]);
  const colorInput = (label: string, key: "backgroundColor" | "textColor" | "accentColor") => <label className="flex items-center justify-between gap-3 text-sm text-black/70">{label}<input aria-label={label} type="color" value={template.config[key] ?? "#FFFFFF"} onChange={(event) => updateConfig(key, event.target.value)} className="h-9 w-14 cursor-pointer rounded border border-black/15 bg-white p-1" /></label>;

  return <main className="mx-auto max-w-7xl space-y-7 p-4 md:p-8">
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div><p className="text-xs font-bold uppercase tracking-[.2em] text-teal-700">Event operations</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-black">Guest passes</h1><p className="mt-2 max-w-2xl text-sm text-black/55">Create branded QR passes, customize their appearance, and distribute them by email or download.</p></div>
      <div className="flex flex-wrap gap-2"><button disabled={!eventId || busy} onClick={generate} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"><WandSparkles size={16}/>{busy ? "Working…" : "Generate passes"}</button><button disabled={!passes.length || busy} onClick={sendAll} className="inline-flex items-center gap-2 rounded-xl border-2 border-black px-4 py-3 text-sm font-semibold disabled:opacity-40"><Mail size={16}/>Email passes</button></div>
    </header>

    <section className="rounded-2xl border-2 border-black/10 bg-white p-4 md:p-5"><label htmlFor="event-select" className="mb-2 block text-xs font-bold uppercase tracking-wider text-black/50">Select event</label><select id="event-select" value={eventId} onChange={(event) => setEventId(event.target.value)} disabled={loading || !events.length} className="w-full max-w-xl rounded-xl border-2 border-black/15 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-teal-700">{events.map((event) => <option key={event.id} value={event.id}>{event.name} · {event.status}</option>)}</select>{!loading && !events.length && <p className="mt-3 text-sm text-black/55">Create an event before generating guest passes.</p>}</section>

    {selectedEvent && <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,.85fr)]">
      <section className="space-y-5 rounded-2xl border-2 border-black/10 bg-white p-5 md:p-6">
        <div><h2 className="text-lg font-bold">Pass designer</h2><p className="mt-1 text-sm text-black/50">Set the event's default visual style. Existing QR credentials are not changed when you edit the design.</p></div>
        <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-semibold text-black/65">Design style<select value={template.design} onChange={(e) => setTemplate((v) => ({ ...v, design: e.target.value as Template["design"] }))} className="mt-2 w-full rounded-xl border-2 border-black/15 bg-white p-3"><option value="professional">Professional corporate</option><option value="creative">Creative</option></select></label><label className="text-sm font-semibold text-black/65">Orientation<select value={template.orientation} onChange={(e) => setTemplate((v) => ({ ...v, orientation: e.target.value as Template["orientation"] }))} className="mt-2 w-full rounded-xl border-2 border-black/15 bg-white p-3"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select></label></div>
        <label className="block text-sm font-semibold text-black/65">Pass heading<input value={template.config.title ?? selectedEvent.name} onChange={(e) => updateConfig("title", e.target.value)} maxLength={100} className="mt-2 w-full rounded-xl border-2 border-black/15 p-3 font-normal text-black outline-none focus:border-teal-700" /></label>
        <div className="grid gap-3 sm:grid-cols-3">{colorInput("Background", "backgroundColor")}{colorInput("Text", "textColor")}{colorInput("Accent", "accentColor")}</div>
        <div><p className="mb-3 text-sm font-semibold text-black/65">Information shown on the pass</p><div className="grid grid-cols-2 gap-3">{([ ["event", "Event name"], ["date", "Date and time"], ["venue", "Venue"], ["access", "Access level"], ["code", "Pass code"] ] as const).map(([key, label]) => <label key={key} className="flex items-center gap-2 text-sm text-black/70"><input type="checkbox" checked={(template.config.visibleFields ?? []).includes(key)} onChange={(e) => updateConfig("visibleFields", e.target.checked ? [...(template.config.visibleFields ?? []), key] : (template.config.visibleFields ?? []).filter((v) => v !== key))} className="h-4 w-4 accent-teal-700"/>{label}</label>)}</div></div>
        {!!template.availableCustomFields?.length && <div><p className="mb-3 text-sm font-semibold text-black/65">Custom registration fields</p><div className="grid grid-cols-2 gap-3">{template.availableCustomFields.map((field) => <label key={field.field_key} className="flex items-center gap-2 text-sm text-black/70"><input type="checkbox" checked={(template.config.customFieldKeys ?? []).includes(field.field_key)} onChange={(e) => updateConfig("customFieldKeys", e.target.checked ? [...(template.config.customFieldKeys ?? []), field.field_key] : (template.config.customFieldKeys ?? []).filter((v) => v !== field.field_key))} className="h-4 w-4 accent-teal-700"/>{field.label}</label>)}</div></div>}
        <button disabled={busy} onClick={saveTemplate} className="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-black/80 disabled:opacity-50"><Save size={16}/>Save pass design</button>
      </section>

      <section className="space-y-4"><div className="flex items-center justify-between"><div><h2 className="text-lg font-bold">Live preview</h2><p className="text-sm text-black/50">Illustrative sample · QR is generated per guest</p></div><span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800">{template.design}</span></div>
        <div className={`mx-auto overflow-hidden rounded-2xl border border-black/15 shadow-xl ${template.orientation === "portrait" ? "max-w-[290px]" : "max-w-[460px]"}`} style={{ backgroundColor: template.config.backgroundColor ?? "#fff", color: template.config.textColor ?? "#172322" }}><div className="p-5 text-white" style={{ backgroundColor: template.config.accentColor ?? "#0f766e" }}><p className="text-[10px] font-bold uppercase tracking-[.22em] opacity-80">LIINKE · GUEST PASS</p><h3 className="mt-2 text-xl font-bold">{template.config.title || selectedEvent.name}</h3></div><div className={`flex gap-4 p-5 ${template.orientation === "landscape" ? "items-center" : "flex-col"}`}><div className="min-w-0 flex-1"><p className="text-xl font-bold">Alex Morgan</p><div className="mt-4 space-y-3 text-xs">{(template.config.visibleFields ?? []).map((key) => <div key={key}><p className="text-[9px] font-bold uppercase tracking-widest opacity-50">{key === "event" ? "Event" : key === "date" ? "Date" : key === "venue" ? "Venue" : key === "access" ? "Access" : "Pass code"}</p><p className="mt-0.5 font-semibold">{{ event: selectedEvent.name, date: selectedEvent.start_at ? new Date(selectedEvent.start_at).toLocaleString() : "To be announced", venue: selectedEvent.venue_name ?? "Event venue", access: "General Admission", code: "LK-EXAMPLE" }[key]}</p></div>)}</div></div><div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-lg border border-black/10 bg-white text-black"><QrCode size={76}/></div></div><div className="border-t border-dashed border-current/20 px-5 py-3 text-[10px] opacity-60">Present this pass at event entry</div></div>
        <div className="rounded-xl bg-black/[.03] p-4 text-sm text-black/60"><p className="font-semibold text-black">Distribution options</p><p className="mt-1">Guests can receive a private download link by email. Organizers can also download all active passes as a ZIP file.</p><button onClick={downloadZip} disabled={!passes.length || busy} className="mt-3 inline-flex items-center gap-2 rounded-lg border border-black/15 bg-white px-3 py-2 text-xs font-semibold text-black disabled:opacity-40"><Download size={14}/>Download all passes (.zip)</button></div>
      </section>
    </div>}

    <section className="overflow-hidden rounded-2xl border-2 border-black/10 bg-white"><div className="flex flex-col gap-3 border-b border-black/10 p-5 sm:flex-row sm:items-center sm:justify-between"><div><h2 className="text-lg font-bold">Issued passes <span className="ml-1 rounded-full bg-black/5 px-2 py-0.5 text-xs">{passes.length}</span></h2><p className="mt-1 text-sm text-black/50">Registered, confirmed and approved guests are eligible for pass generation.</p></div><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search guest or pass code" className="w-full rounded-xl border border-black/15 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-700 sm:w-64"/></div></div>
      {!passes.length ? <div className="p-12 text-center"><Ticket className="mx-auto h-9 w-9 text-black/25"/><p className="mt-3 font-semibold">No passes generated yet</p><p className="mt-1 text-sm text-black/50">Generate passes to create a unique QR credential for each eligible guest.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-black/[.03] text-[10px] uppercase tracking-wider text-black/45"><tr><th className="px-5 py-3">Guest</th><th className="px-5 py-3">Pass code</th><th className="px-5 py-3">Pass status</th><th className="px-5 py-3">Delivery</th><th className="px-5 py-3">Issued</th><th className="px-5 py-3">Actions</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id} className="border-t border-black/5"><td className="px-5 py-4"><p className="font-semibold">{item.guest_name}</p><p className="text-xs text-black/45">{item.email ?? "No email address"}</p></td><td className="px-5 py-4 font-mono text-xs">{item.code}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "active" ? "bg-teal-50 text-teal-800" : "bg-red-50 text-red-700"}`}>{item.status}</span></td><td className="px-5 py-4 capitalize text-black/60">{item.delivery_status.replaceAll("_", " ")}</td><td className="px-5 py-4 text-xs text-black/50">{new Date(item.issued_at).toLocaleDateString()}</td><td className="px-5 py-4"><div className="flex items-center gap-3">{item.status === "active" && item.email && <button onClick={() => void resend(item.id)} className="text-xs font-semibold text-teal-700 hover:underline">Resend</button>}{item.status === "active" && <button onClick={() => void revoke(item.id)} className="text-xs font-semibold text-red-600 hover:underline">Revoke</button>}</div></td></tr>)}</tbody></table>{!filtered.length && <p className="p-8 text-center text-sm text-black/50">No matching passes.</p>}</div>}
      <div className="flex justify-end border-t border-black/10 p-3"><button onClick={() => void loadEventData()} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-black/60 hover:bg-black/5"><RefreshCw size={14}/>Refresh</button></div>
    </section>
    <p className="text-xs text-black/40">Pass scanning and entry validation will be implemented separately. Revocation is supported by the backend API; scanning is not enabled in this phase.</p>
  </main>;
}
