import { useRef, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import type { Guest } from "@/lib/guest-types";
import { Segmented } from "../ui/Segmented";
import { inputClass } from "../styles";
import { initials } from "../utils";
import { FORM_FIELDS, type AddMode, type GuestForm } from "../types";

type Props = {
  mode: AddMode;
  onModeChange: (mode: AddMode) => void;
  form: GuestForm;
  onFormChange: (key: keyof GuestForm, value: string) => void;
  selectedGuest: Guest | null;
  onSelectGuest: (guest: Guest | null) => void;
  registeredGuestIds: Set<number>;
  /** User chose to add a guest the directory search didn't find. */
  onAddAsNew: (name: string) => void;
};

/** Step 1 of "Add a guest": new guest form, or search the directory. */
export function GuestSelector({
  mode,
  onModeChange,
  form,
  onFormChange,
  selectedGuest,
  onSelectGuest,
  registeredGuestIds,
  onAddAsNew,
}: Props) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<Guest[]>([]);
  const [searching, setSearching] = useState(false);
  const token = useRef(0);

  const resetSearch = () => {
    token.current++;
    setSearch("");
    setResults([]);
    setSearching(false);
  };

  function onSearchChange(value: string) {
    setSearch(value);
    onSelectGuest(null);
    const current = ++token.current;
    if (!value.trim()) {
      setResults([]);
      setSearching(false);
      return;
    }
    setSearching(true);
    window.setTimeout(async () => {
      if (current !== token.current) return;
      try {
        const response = await fetch(
          `/api/guests?search=${encodeURIComponent(value)}&limit=10&offset=0`,
        );
        const data = await response.json().catch(() => null);
        if (current === token.current && response.ok) {
          setResults(Array.isArray(data) ? data : (data?.guests ?? []));
        }
      } finally {
        if (current === token.current) setSearching(false);
      }
    }, 250);
  }

  return (
    <>
      <Segmented<AddMode>
        label="Guest type"
        value={mode}
        onChange={(m) => {
          resetSearch();
          onModeChange(m);
        }}
        options={[
          { value: "new", label: "New guest" },
          { value: "existing", label: "From directory" },
        ]}
      />

      {mode === "new" ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {FORM_FIELDS.map(({ key, label, type }) => (
            <label
              key={key}
              className={`space-y-1.5 text-sm font-medium text-black ${
                key === "full_name" ? "sm:col-span-2" : ""
              }`}
            >
              <span>
                {label}
                {key === "full_name" && <span className="text-teal-700"> *</span>}
              </span>
              <input
                className={inputClass}
                type={type ?? "text"}
                value={form[key]}
                onChange={(e) => onFormChange(key, e.target.value)}
              />
            </label>
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {selectedGuest ? (
            <div className="flex items-center gap-3 rounded-2xl border-2 border-black bg-white p-3.5 shadow-[3px_3px_0_0_#0d9488]">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-black bg-teal-600 text-sm font-bold text-white">
                {initials(selectedGuest.full_name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-black">
                  {selectedGuest.full_name}
                </p>
                <p className="truncate text-sm text-black/55">
                  {selectedGuest.email ??
                    selectedGuest.phone ??
                    "No contact details"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectGuest(null);
                  resetSearch();
                }}
                className="rounded-full border border-black/20 px-3 py-1 text-xs font-semibold hover:border-black hover:bg-black hover:text-white"
              >
                Change
              </button>
            </div>
          ) : (
            <>
              <label className="relative block">
                <span className="sr-only">Search the guest directory</span>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40"
                  aria-hidden
                />
                <input
                  className={`${inputClass} pl-10`}
                  placeholder="Search name or email"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  autoFocus
                />
                {searching && (
                  <LoaderCircle className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-black/40" />
                )}
              </label>

              {results.length > 0 && (
                <ul className="divide-y divide-black/10 overflow-hidden rounded-2xl border-2 border-black">
                  {results.map((guest) => {
                    const already = registeredGuestIds.has(guest.id);
                    return (
                      <li key={guest.id}>
                        <button
                          type="button"
                          disabled={already}
                          onClick={() => {
                            onSelectGuest(guest);
                            setSearch(guest.full_name);
                            setResults([]);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left text-sm transition hover:bg-teal-50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-black">
                              {guest.full_name}
                            </span>
                            <span className="block truncate text-black/50">
                              {guest.email ?? guest.phone ?? "No contact details"}
                            </span>
                          </span>
                          {already && (
                            <span className="shrink-0 rounded-full border border-black/25 px-2 py-0.5 text-xs font-medium text-black/60">
                              Already registered
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}

              {search.trim() && !searching && results.length === 0 && (
                <p className="text-sm text-black/55">
                  No one in the directory matches.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      const name = search;
                      resetSearch();
                      onAddAsNew(name);
                    }}
                    className="font-semibold text-teal-700 underline underline-offset-4 hover:text-black"
                  >
                    Add them as a new guest
                  </button>
                </p>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}
