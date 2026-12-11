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
      className="min-h-11 shrink-0 rounded-[10px] border-[1.5px] border-clay-line px-4 text-sm font-bold text-clay transition-colors hover:bg-clay-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
    >
      Cancel
    </button>
  );
}
