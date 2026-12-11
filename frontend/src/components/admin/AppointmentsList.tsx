import { CancelButton } from "@/components/admin/CancelButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatDisplayDate } from "@/lib/date";
import type { Appointment } from "@/services/appointmentService";

export interface AppointmentsViewProps {
  appointments: Appointment[];
  onCancel: (appointment: Appointment) => void;
}

/**
 * The appointments as a stacked list, for screens too narrow for the table (below 1280px):
 * there, the status and the Cancel button would sit far off-screen. The page
 * renders both views and CSS shows one, so they share the same data and
 * handler; the hidden one is also hidden from screen readers.
 */
export function AppointmentsList({
  appointments,
  onCancel,
}: AppointmentsViewProps) {
  return (
    <ul className="-mx-4 divide-y divide-line border-t border-line text-sm text-ink-soft sm:-mx-8 xl:hidden">
      {appointments.map((appointment) => (
        <li key={appointment.id} className="px-4 py-4 sm:px-8">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold text-ink">
                {formatDisplayDate(appointment.appointment_date)}
              </p>
              <p className="mt-0.5 tabular-nums text-ink-soft">
                {appointment.start_time}–{appointment.end_time}
              </p>
            </div>
            <StatusBadge status={appointment.status} />
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className="font-semibold wrap-break-word text-ink">
                {appointment.customer_name}
              </p>
              <p>
                <a
                  href={`tel:${appointment.customer_phone}`}
                  className="hover:text-forest hover:underline"
                >
                  {appointment.customer_phone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${appointment.customer_email}`}
                  className="break-all hover:text-forest hover:underline"
                >
                  {appointment.customer_email}
                </a>
              </p>
            </div>

            {/* A cancelled appointment cannot be cancelled again. */}
            {appointment.status === "confirmed" && (
              <CancelButton appointment={appointment} onCancel={onCancel} />
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
