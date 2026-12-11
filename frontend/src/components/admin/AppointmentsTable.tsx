import type { AppointmentsViewProps } from "@/components/admin/AppointmentsList";
import { CancelButton } from "@/components/admin/CancelButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { formatDisplayDate } from "@/lib/date";

/** The appointments as a table, for wide screens. */
export function AppointmentsTable({
  appointments,
  onCancel,
}: AppointmentsViewProps) {
  return (
    <div className="-mx-4 hidden overflow-x-auto sm:-mx-8 lg:block">
      <table className="w-full min-w-208 text-left text-sm">
        <thead className="border-b border-slate-200 text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-medium sm:px-8">
              Date
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Time
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Name
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Phone
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Email
            </th>
            <th scope="col" className="px-3 py-3 font-medium">
              Status
            </th>
            <th scope="col" className="px-4 py-3 text-right font-medium sm:px-8">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-slate-700">
          {appointments.map((appointment) => (
            <tr key={appointment.id}>
              <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900 sm:px-8">
                {formatDisplayDate(appointment.appointment_date)}
              </td>
              <td className="whitespace-nowrap px-3 py-3 tabular-nums">
                {appointment.start_time}–{appointment.end_time}
              </td>
              <td className="px-3 py-3">{appointment.customer_name}</td>
              <td className="whitespace-nowrap px-3 py-3">
                <a
                  href={`tel:${appointment.customer_phone}`}
                  className="hover:text-teal-700 hover:underline"
                >
                  {appointment.customer_phone}
                </a>
              </td>
              <td className="px-3 py-3">
                <a
                  href={`mailto:${appointment.customer_email}`}
                  className="break-all hover:text-teal-700 hover:underline"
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
                  <span className="px-3 text-slate-400">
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
