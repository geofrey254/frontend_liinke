"use client";

import React, { useEffect } from "react";
import { Plus, Search, X } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Toolbar: title, primary action and a "scoreboard" of key numbers    */
/* ------------------------------------------------------------------ */

export type Stat = { label: string; value: number | string };

export function PanelToolbar({
  title,
  description,
  actionLabel,
  onAction,
  stats,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  stats?: Stat[];
}) {
  return (
    <header className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-black">
            {title}
          </h3>
          <p className="mt-1 max-w-xl text-sm text-black/60">{description}</p>
        </div>

        {actionLabel && onAction && (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center gap-2 rounded-full bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black active:translate-y-px"
          >
            <Plus className="h-4 w-4" aria-hidden />
            {actionLabel}
          </button>
        )}
      </div>

      {stats && stats.length > 0 && (
        <dl className="flex w-fit max-w-full divide-x-2 divide-black overflow-hidden rounded-xl border-2 border-black bg-white shadow-[4px_4px_0_0_#0d9488]">
          {stats.map((s) => (
            <div key={s.label} className="px-5 py-3">
              <dd className="text-2xl font-semibold tabular-nums leading-none text-black">
                {s.value}
              </dd>
              <dt className="mt-1.5 text-xs text-black/60">{s.label}</dt>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Search + filter chips                                               */
/* ------------------------------------------------------------------ */

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="relative block w-full sm:max-w-xs">
      <span className="sr-only">{placeholder}</span>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
        aria-hidden
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-full border border-black/15 bg-white py-2.5 pl-10 pr-10 text-sm text-black placeholder:text-black/40 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-black/50 hover:bg-black/5 hover:text-black"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </label>
  );
}

export function FilterChips<T extends string>({
  options,
  active,
  onChange,
}: {
  options: { value: T; label: string; count: number }[];
  active: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
      {options.map((o) => {
        const on = o.value === active;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              on
                ? "border-black bg-black text-white"
                : "border-black/15 bg-white text-black/70 hover:border-black hover:text-black"
            }`}
          >
            {o.label}
            <span
              className={`rounded-full px-1.5 text-xs tabular-nums ${
                on ? "bg-white/20" : "bg-black/5"
              }`}
            >
              {o.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Nudge: a quiet next-step hint                                       */
/* ------------------------------------------------------------------ */

export function Nudge({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-r-xl border-l-4 border-teal-600 bg-teal-50 px-4 py-3 text-sm text-black/75">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty + no-results states                                           */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon,
  title,
  body,
  examples,
  actionLabel,
  onAction,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  examples?: string[];
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border-2 border-dashed border-black/25 px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-black bg-teal-600 text-white shadow-[4px_4px_0_0_#000]">
        {icon}
      </span>
      <h4 className="mt-6 text-lg font-semibold text-black">{title}</h4>
      <p className="mt-1.5 max-w-md text-sm text-black/60">{body}</p>

      {examples && examples.length > 0 && (
        <ul
          className="mt-5 flex flex-wrap justify-center gap-2"
          aria-label="Examples"
        >
          {examples.map((e) => (
            <li
              key={e}
              className="rounded-full border border-dashed border-black/30 px-3 py-1 text-sm text-black/60"
            >
              {e}
            </li>
          ))}
        </ul>
      )}

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <Plus className="h-4 w-4" aria-hidden />
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function NoResults({
  what,
  onClear,
}: {
  what: string;
  onClear: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-black/10 px-6 py-12 text-center">
      <p className="text-base font-semibold text-black">No {what} match</p>
      <p className="mt-1 text-sm text-black/60">
        Try a different search or clear the filters.
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-4 rounded-full border border-black px-4 py-2 text-sm font-medium text-black transition hover:bg-black hover:text-white"
      >
        Clear filters
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Modal overlay: Esc to close, click outside, scroll lock             */
/* ------------------------------------------------------------------ */

export function ModalOverlay({
  onClose,
  label,
  children,
}: {
  onClose: () => void;
  label: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
    >
      {children}
    </div>
  );
}
