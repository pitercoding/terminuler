import { useState } from "react";
import { summarizeAppointments } from "@/lib/summary";
import { getTodayDate } from "@/lib/date";
import type { Appointment } from "@/services/appointmentService";

/** "Today, 14:00" or "Mon, Dec 14, 14:00". */
function describeStart(appointment: Appointment, today: string): string {
  if (appointment.appointment_date === today) {
    return `Today, ${appointment.start_time}`;
  }

  const [year, month, day] = appointment.appointment_date
    .split("-")
    .map(Number);
  const date = new Date(year, month - 1, day).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return `${date}, ${appointment.start_time}`;
}

/**
 * Three numbers the admin looks for first: the next appointment, how many
 * are left today and how many are ahead in total.
 */
export function AppointmentsSummary({
  appointments,
}: {
  appointments: Appointment[];
}) {
  // The clock is read once when the page loads: the summary does not tick.
  const [now] = useState(() => new Date());
  const summary = summarizeAppointments(appointments, now);

  return (
    <dl className="grid gap-3 sm:grid-cols-3 sm:gap-4">
      <div className="rounded-2xl bg-forest px-5 py-4 text-cream sm:px-6 sm:py-5">
        <dt className="text-sm text-[#d9e0c6]">Next appointment</dt>
        <dd className="mt-1 font-display text-2xl font-semibold">
          {summary.next ? describeStart(summary.next, getTodayDate(now)) : "None"}
        </dd>
        {summary.next && (
          <dd className="mt-0.5 break-words text-sm text-[#d9e0c6]">
            {summary.next.customer_name}
          </dd>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-card px-5 py-4 sm:px-6 sm:py-5">
        <dt className="text-sm text-ink-soft">Today</dt>
        <dd className="mt-1 font-display text-3xl font-semibold text-ink">
          {summary.today}
        </dd>
      </div>

      <div className="rounded-2xl border border-line bg-card px-5 py-4 sm:px-6 sm:py-5">
        <dt className="text-sm text-ink-soft">Upcoming</dt>
        <dd className="mt-1 font-display text-3xl font-semibold text-ink">
          {summary.upcoming}
        </dd>
      </div>
    </dl>
  );
}
