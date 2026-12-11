import { useEffect, useRef } from "react";
import { primaryButtonClassName } from "@/components/styles";
import { formatDisplayDate } from "@/lib/date";
import type { Appointment } from "@/services/appointmentService";

interface AppointmentSuccessProps {
  appointment: Appointment;
  onBookAnother: () => void;
}

export function AppointmentSuccess({
  appointment,
  onBookAnother,
}: AppointmentSuccessProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The form this screen replaces had focus, so focus moves to the heading
  // for screen readers to announce the confirmation.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section className="rounded-2xl border border-line bg-card px-5 py-10 text-center shadow-sm sm:px-10 sm:py-12">
      <div
        aria-hidden="true"
        className="mx-auto flex size-[68px] items-center justify-center rounded-full bg-forest ring-8 ring-sage-soft"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-8 text-cream"
        >
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </div>

      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mt-7 font-display text-3xl font-semibold tracking-tight text-ink focus:outline-none sm:text-4xl"
      >
        Appointment confirmed!
      </h1>

      <p className="mt-2.5 text-base text-ink-soft sm:text-[17px]">
        Your appointment has been successfully booked.
      </p>

      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-dashed border-[#c9b48f] bg-sand px-4 py-5">
        <p className="font-display text-xl font-semibold text-ink">
          {formatDisplayDate(appointment.appointment_date)}
        </p>
        <p className="mt-1.5 text-lg font-semibold tabular-nums text-clay">
          {appointment.start_time} – {appointment.end_time}
        </p>
      </div>

      <p className="mt-8 text-[15px] text-ink-soft">
        A confirmation email will be sent to
      </p>
      <p className="mt-1 break-all text-[17px] font-semibold text-ink">
        {appointment.customer_email}
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        This is a demo, so the email may not arrive.
      </p>

      <button
        type="button"
        onClick={onBookAnother}
        className={`mt-10 w-full sm:w-auto sm:px-7 ${primaryButtonClassName}`}
      >
        Book another appointment
      </button>
    </section>
  );
}
