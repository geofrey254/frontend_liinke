import { LoaderCircle, UserPlus } from "lucide-react";
import { pillPrimary } from "../styles";
import type { AddMode } from "../types";

type Props = {
  mode: AddMode;
  guestReady: boolean;
  guestName?: string;
  levelName?: string;
  missingFields: string[];
  canRegister: boolean;
  saving: boolean;
  onRegister: () => void;
};

/** Sticky footer: says what's missing, or what is about to happen. */
export function RegisterBar({
  mode,
  guestReady,
  guestName,
  levelName,
  missingFields,
  canRegister,
  saving,
  onRegister,
}: Props) {
  return (
    <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t-2 border-black bg-white px-5 py-4 sm:px-8">
      <p className="min-w-0 text-sm text-black/65">
        {!guestReady ? (
          mode === "existing"
            ? "Choose a guest from the directory to continue."
            : "Enter the guest's full name to continue."
        ) : missingFields.length > 0 ? (
          `Fill in: ${missingFields.join(", ")}.`
        ) : (
          <>
            Registering <strong className="text-black">{guestName}</strong>
            {levelName ? (
              <>
                {" "}as <strong className="text-black">{levelName}</strong>
              </>
            ) : (
              " with no access level"
            )}
          </>
        )}
      </p>
      <button
        type="button"
        disabled={!canRegister || saving}
        onClick={onRegister}
        className={pillPrimary}
      >
        {saving ? (
          <LoaderCircle className="h-4 w-4 animate-spin" />
        ) : (
          <UserPlus className="h-4 w-4" aria-hidden />
        )}
        Register guest
      </button>
    </div>
  );
}
