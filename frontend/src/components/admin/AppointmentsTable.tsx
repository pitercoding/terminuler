import type { AppointmentsViewProps } from "@/components/admin/AppointmentsList";
import { CancelButton } from "@/components/admin/CancelButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatShortDate } from "@/lib/date";

/** The appointments as a table, for wide screens. */
export function AppointmentsTable({
  appointments,
  onCancel,
}: AppointmentsViewProps) {
  return (
    <div className="-mx-4 hidden overflow-x-auto sm:-mx-8 xl:block">
      <table className="w-full min-w-208 text-left text-sm">
        <thead className="border-b border-line text-ink-soft">
          <tr>
            <th scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider sm:px-8">
              Date
            </th>
            <th scope="col" className="px-3 py-3 text-xs font-semibold uppercase tracking-wider">
              Time
            </th>
            <th scope="col" className="px-3 py-3 text-xs font-semibold uppercase tracking-wider">
              Name
            </th>
            <th scope="col" className="px-3 py-3 text-xs font-semibold uppercase tracking-wider">
              Phone
            </th>
            <th scope="col" className="px-3 py-3 text-xs font-semibold uppercase tracking-wider">
              Email
            </th>
            <th scope="col" className="px-3 py-3 text-xs font-semibold uppercase tracking-wider">
              Status
            </th>
            <th scope="col" className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider sm:px-8">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line text-ink-soft">
          {appointments.map((appointment) => (
            <tr key={appointment.id}>
              <td className="whitespace-nowrap px-4 py-3 font-semibold text-ink sm:px-8">
                {formatShortDate(appointment.appointment_date)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 tabular-nums">
                {appointment.start_time}–{appointment.end_time}
              </td>
              <td className="min-w-40 px-3 py-3 font-semibold text-ink">
                {appointment.customer_name}
              </td>
              <td className="whitespace-nowrap px-3 py-3">
                <a
                  href={`tel:${appointment.customer_phone}`}
                  className="hover:text-forest hover:underline"
                >
                  {appointment.customer_phone}
                </a>
              </td>
              <td className="min-w-56 px-3 py-3">
                <a
                  href={`mailto:${appointment.customer_email}`}
                  className="[overflow-wrap:anywhere] hover:text-forest hover:underline"
                >
                  {appointment.customer_email}
                </a>
              </td>
              <td className="whitespace-nowrap px-3 py-3">
                <StatusBadge status={appointment.status} />
              </td>
              <td className="px-4 py-3 text-right sm:px-8">
                {/* A cancelled appointment cannot be cancelled again. */}
                {appointment.status === "confirmed" ? (
                  <CancelButton
                    appointment={appointment}
                    onCancel={onCancel}
                  />
                ) : (
                  <span className="px-3 text-ink-soft">
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">No actions</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
