import { formatDisplayDate } from "@/lib/date";
import type { Appointment } from "@/services/appointmentService";

// Shared by the list and the table, so both views label the action the same.
export function CancelButton({
  appointment,
  onCancel,
}: {
  appointment: Appointment;
  onCancel: (appointment: Appointment) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onCancel(appointment)}
      aria-label={`Cancel appointment of ${appointment.customer_name} on ${formatDisplayDate(appointment.appointment_date)} at ${appointment.start_time}`}
      className="shrink-0 rounded-lg px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
    >
      Cancel
    </button>
  );
}
