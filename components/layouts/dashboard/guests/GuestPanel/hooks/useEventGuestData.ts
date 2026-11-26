import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import type {
  AccessLevel,
  CustomField,
  EventRegistration,
  Guest,
} from "@/lib/guest-types";
import { message } from "../utils";

/** Loads everything the panel needs for one event and exposes a reload. */
export function useEventGuestData(eventId: number) {
  const [accessLevels, setAccessLevels] = useState<AccessLevel[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [registrationGuests, setRegistrationGuests] = useState<
    Record<number, Guest>
  >({});
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const [levelsResponse, fieldsResponse, registrationsResponse] =
        await Promise.all([
          fetch(`/api/events/${eventId}/access-levels`),
          fetch(`/api/events/${eventId}/custom-fields`),
          fetch(`/api/events/${eventId}/guest-registrations`),
        ]);
      const [levels, fields, eventRegistrations] = await Promise.all([
        levelsResponse.json(),
        fieldsResponse.json(),
        registrationsResponse.json(),
      ]);
      if (
        !levelsResponse.ok ||
        !fieldsResponse.ok ||
        !registrationsResponse.ok
      ) {
        throw new Error(
          message(
            !levelsResponse.ok
              ? levels
              : !fieldsResponse.ok
                ? fields
                : eventRegistrations,
            "Unable to load event guest data.",
          ),
        );
      }
      setAccessLevels(Array.isArray(levels) ? levels : []);
      setCustomFields(Array.isArray(fields) ? fields : []);
      const nextRegistrations: EventRegistration[] = Array.isArray(
        eventRegistrations,
      )
        ? eventRegistrations
        : (eventRegistrations?.registrations ?? []);
      setRegistrations(nextRegistrations);

      const guestResults = await Promise.all(
        nextRegistrations.map(async (registration) => {
          const response = await fetch(`/api/guests/${registration.guest_id}`);
          const guest = await response.json().catch(() => null);
          return response.ok && guest
            ? ([registration.guest_id, guest] as const)
            : null;
        }),
      );
      setRegistrationGuests(
        Object.fromEntries(
          guestResults.filter(
            (result): result is readonly [number, Guest] => result !== null,
          ),
        ),
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load event guest data.",
      );
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  const activeLevels = useMemo(
    () => accessLevels.filter((level) => level.is_active !== false),
    [accessLevels],
  );
  const activeFields = useMemo(
    () => customFields.filter((f) => f.is_active),
    [customFields],
  );
  const registeredGuestIds = useMemo(
    () => new Set(registrations.map((r) => r.guest_id)),
    [registrations],
  );

  return {
    accessLevels,
    activeLevels,
    activeFields,
    registrations,
    registrationGuests,
    registeredGuestIds,
    loading,
    reload,
  };
}
