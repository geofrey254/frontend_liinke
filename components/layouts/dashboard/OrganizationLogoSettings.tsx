"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { FiRefreshCw, FiTrash2, FiUploadCloud } from "react-icons/fi";
import { useOrganization, useUpdateOrganization } from "./organization-provider";

const MAX_BYTES = 2 * 1024 * 1024;
const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

export default function OrganizationLogoSettings() {
  const current = useOrganization();
  const updateOrganization = useUpdateOrganization();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const organization = current.organization;
  const canManage = current.membership.role === "owner" || current.membership.role === "admin";

  async function upload(file?: File) {
    if (!file) return;
    setError(null);
    setMessage(null);
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Choose a PNG, JPG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("The logo must be 2 MB or smaller.");
      return;
    }

    setPreview(URL.createObjectURL(file));
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/organization/logo", { method: "POST", body });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.error ?? "Logo upload failed. Please try again.");
      }
      if (result?.data?.organization) {
        updateOrganization(result.data);
      } else if (result?.data?.id) {
        updateOrganization({ ...current, organization: result.data });
      } else {
        throw new Error("The server returned an unexpected organization response.");
      }
      setPreview(null);
      setMessage("Organization logo updated successfully.");
    } catch (err) {
      setPreview(null);
      setError(err instanceof Error ? err.message : "Logo upload failed.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function removeLogo() {
    setError(null);
    setMessage(null);
    setBusy(true);
    try {
      const response = await fetch("/api/organization/logo", { method: "DELETE" });
      const result = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(result?.error ?? "Logo removal failed. Please try again.");
      }
      if (result?.data?.id) {
        updateOrganization({ ...current, organization: result.data });
      } else {
        throw new Error("The server returned an unexpected organization response.");
      }
      setPreview(null);
      setMessage("Organization logo removed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Logo removal failed.");
    } finally {
      setBusy(false);
    }
  }

  const displayedLogo = preview ?? organization.logo_url ?? null;

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-600">Branding</p>
        <h3 className="mt-1 text-lg font-bold text-black">Organization logo</h3>
        <p className="mt-1 text-sm text-black/55">Your logo appears in the workspace sidebar and can be used across organization-branded experiences.</p>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        className="sr-only"
        disabled={!canManage || busy}
        onChange={(event) => upload(event.target.files?.[0])}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-black/10 bg-[#f8f8f8]">
          {displayedLogo ? (
            <Image src={displayedLogo} alt={`${organization.name} logo`} width={96} height={96} unoptimized className="h-full w-full object-contain p-2" />
          ) : (
            <span className="text-2xl font-bold text-teal-700">{organization.name.split(/\s+/).filter(Boolean).map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-black">{organization.name}</p>
          <p className="mt-1 text-xs text-black/50">PNG, JPG or WebP · Maximum 2 MB</p>
          {canManage ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">
                <FiUploadCloud aria-hidden /> {busy ? "Saving…" : organization.logo_url ? "Replace logo" : "Upload logo"}
              </button>
              {organization.logo_url && (
                <button type="button" disabled={busy} onClick={removeLogo} className="inline-flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-sm font-semibold text-black/70 transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50">
                  <FiTrash2 aria-hidden /> Remove
                </button>
              )}
              {preview && <span className="inline-flex items-center gap-1 text-xs text-black/50"><FiRefreshCw className="animate-spin" /> Uploading preview…</span>}
            </div>
          ) : (
            <p className="mt-3 text-xs text-black/55">Only organization owners and admins can change the logo.</p>
          )}
        </div>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 rounded-lg bg-teal-50 px-3 py-2 text-sm text-teal-800">{message}</p>}
    </section>
  );
}
