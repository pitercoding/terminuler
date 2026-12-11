import { useEffect, useRef } from "react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { formatDisplayDate } from "@/lib/date";
import type { Appointment } from "@/services/appointmentService";

interface CancelAppointmentDialogProps {
  appointment: Appointment;
  cancelling: boolean;
  error: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Asks the admin to confirm a cancellation. A modal <dialog> traps focus,
 * makes the rest of the page inert and closes on Escape, except while the
 * request is in flight.
 */
export function CancelAppointmentDialog({
  appointment,
  cancelling,
  error,
  onConfirm,
  onClose,
}: CancelAppointmentDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cancel-dialog-title"
      aria-describedby="cancel-dialog-description"
      onCancel={(event) => {
        if (cancelling) {
          event.preventDefault();
        }
      }}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6 shadow-xl backdrop:bg-slate-900/40 sm:p-8"
    >
      <h2
        id="cancel-dialog-title"
        className="text-lg font-semibold text-slate-900"
      >
        Cancel appointment?
      </h2>

      <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm">
        <p className="font-medium text-slate-900">
          {appointment.customer_name}
        </p>
        <p className="mt-0.5 tabular-nums text-slate-600">
          {formatDisplayDate(appointment.appointment_date)} ·{" "}
          {appointment.start_time}–{appointment.end_time}
        </p>
      </div>

      <p
        id="cancel-dialog-description"
        className="mt-4 text-sm text-slate-600"
      >
        The time slot becomes available for booking again. This action cannot be
        undone.
      </p>

      {error && (
        <div className="mt-4">
          <ErrorMessage message={error} />
        </div>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          disabled={cancelling}
          onClick={() => dialogRef.current?.close()}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Keep appointment
        </button>
        <button
          type="button"
          disabled={cancelling}
          onClick={onConfirm}
          className="rounded-lg bg-red-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {cancelling ? "Cancelling…" : "Cancel appointment"}
        </button>
      </div>
    </dialog>
  );
}
