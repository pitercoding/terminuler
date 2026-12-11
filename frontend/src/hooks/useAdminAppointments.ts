import { useEffect, useState } from "react";
import {
  AppointmentApiError,
  getAdminAppointments,
  type Appointment,
} from "@/services/appointmentService";

export type AppointmentsState =
  | { status: "loading" }
  | { status: "error"; message: string; canRetry: boolean }
  | { status: "loaded"; appointments: Appointment[] };

/**
 * Returns the message shown when the appointments cannot be loaded. A 401
 * means the session ended and a 403 that the user is not the admin; in
 * both cases retrying fails again, so no retry is offered.
 */
function loadFailure(err: unknown): { message: string; canRetry: boolean } {
  if (err instanceof AppointmentApiError && err.status === 401) {
    return {
      message: "Your session has expired. Reload the page to sign in again.",
      canRetry: false,
    };
  }

  if (err instanceof AppointmentApiError && err.status === 403) {
    return {
      message: "Your account does not have access to the admin dashboard.",
      canRetry: false,
    };
  }

  return {
    message: "Unable to load appointments. Please try again.",
    canRetry: true,
  };
}

async function loadAppointments(): Promise<AppointmentsState> {
  try {
    const appointments = await getAdminAppointments();

    return { status: "loaded", appointments };
  } catch (err) {
    return { status: "error", ...loadFailure(err) };
  }
}

/** Loads the upcoming appointments of the admin dashboard. */
export function useAdminAppointments() {
  const [state, setState] = useState<AppointmentsState>({
    status: "loading",
  });

  useEffect(() => {
    let ignore = false;

    loadAppointments().then((result) => {
      if (!ignore) {
        setState(result);
      }
    });

    return () => {
      ignore = true;
    };
  }, []);

  function retry() {
    setState({ status: "loading" });
    loadAppointments().then(setState);
  }

  /**
   * Marks the appointment as cancelled in place, so it stays in the
   * history. The API answers 204 without a body, so cancelled_at is the
   * browser's time until the next load brings the stored one.
   */
  function markCancelled(id: number) {
    const cancelledAt = new Date().toISOString();

    setState((current) =>
      current.status === "loaded"
        ? {
            ...current,
            appointments: current.appointments.map((appointment) =>
              appointment.id === id
                ? {
                    ...appointment,
                    status: "cancelled",
                    cancelled_at: cancelledAt,
                  }
                : appointment,
            ),
          }
        : current,
    );
  }

  return { state, retry, markCancelled };
}
