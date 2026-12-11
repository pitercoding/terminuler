import { getTodayDate } from "@/lib/date";
import type { Appointment } from "@/services/appointmentService";

export interface AppointmentsSummary {
  /** Confirmed appointments that have not ended yet. */
  upcoming: number;
  /** The same, restricted to today. */
  today: number;
  /** The first of them, or null when there is none. */
  next: Appointment | null;
}

/**
 * Counts what is still ahead of the admin. Cancelled appointments and the
 * ones that already ended today do not count. Dates and times are compared
 * as text: YYYY-MM-DD and HH:MM sort chronologically.
 */
export function summarizeAppointments(
  appointments: Appointment[],
  now: Date,
): AppointmentsSummary {
  const today = getTodayDate(now);
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;

  const ahead = appointments
    .filter(
      (appointment) =>
        appointment.status === "confirmed" &&
        `${appointment.appointment_date} ${appointment.end_time}` >
          `${today} ${time}`,
    )
    .sort((a, b) =>
      `${a.appointment_date} ${a.start_time}`.localeCompare(
        `${b.appointment_date} ${b.start_time}`,
      ),
    );

  return {
    upcoming: ahead.length,
    today: ahead.filter((a) => a.appointment_date === today).length,
    next: ahead[0] ?? null,
  };
}
