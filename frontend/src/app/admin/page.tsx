"use client";

import { SignOutButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { AppointmentsSummary } from "@/components/admin/AppointmentsSummary";
import { AppointmentsBrowser } from "@/components/admin/AppointmentsBrowser";
import { CancelAppointmentDialog } from "@/components/admin/CancelAppointmentDialog";
import { BrandMark } from "@/components/BrandMark";
import { ErrorMessage } from "@/components/ErrorMessage";
import { cardClassName, focusRingClassName } from "@/components/styles";
import { useAdminAppointments } from "@/hooks/useAdminAppointments";
import {
  AppointmentApiError,
  cancelAdminAppointment,
  type Appointment,
} from "@/services/appointmentService";

export default function AdminPage() {
  const { state, retry, markCancelled } = useAdminAppointments();

  // The appointment awaiting confirmation in the cancel dialog, if any.
  const [pendingCancel, setPendingCancel] = useState<Appointment | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  function openCancelDialog(appointment: Appointment) {
    setCancelError(null);
    setPendingCancel(appointment);
  }

  function closeCancelDialog() {
    setPendingCancel(null);
    setCancelError(null);
  }

  async function handleConfirmCancel() {
    if (!pendingCancel || cancelling) {
      return;
    }

    setCancelling(true);
    setCancelError(null);

    try {
      await cancelAdminAppointment(pendingCancel.id);

      markCancelled(pendingCancel.id);
      closeCancelDialog();
    } catch (err) {
      // Already cancelled elsewhere: the outcome the admin wanted.
      if (err instanceof AppointmentApiError && err.status === 404) {
        markCancelled(pendingCancel.id);
        closeCancelDialog();
      } else {
        setCancelError("Unable to cancel the appointment. Please try again.");
      }
    } finally {
      setCancelling(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 xl:max-w-7xl">
      <nav className="mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3">
          <BrandMark />
          <span className="rounded-full bg-sage-soft px-2.5 py-1 text-[13px] font-semibold text-forest-dark">
            Admin
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className={`flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold text-forest transition-colors hover:bg-forest/10 sm:px-4 ${focusRingClassName}`}
          >
            <span aria-hidden="true">←</span>
            <span className="ml-1.5">Back to booking</span>
          </Link>

          {/* Clerk ends the session; /admin then shows the sign-in again. */}
          <SignOutButton redirectUrl="/admin">
            <button
              type="button"
              className={`min-h-11 rounded-full border-[1.5px] border-forest px-4 text-[15px] font-semibold text-forest transition-colors hover:bg-forest/10 ${focusRingClassName}`}
            >
              Logout
            </button>
          </SignOutButton>
        </div>
      </nav>

      <header>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-ink-soft sm:text-[17px]">
          Upcoming appointments, from today onwards.
        </p>
      </header>

      {state.status === "loaded" && (
        <div className="mt-6">
          <AppointmentsSummary appointments={state.appointments} />
        </div>
      )}

      <section
        aria-labelledby="appointments-heading"
        aria-busy={state.status === "loading"}
        className={`mt-6 ${cardClassName} px-4 py-6 sm:p-8`}
      >
        <h2
          id="appointments-heading"
          className="font-display text-xl font-semibold text-ink sm:text-[22px]"
        >
          Appointments
          {state.status === "loaded" && (
            <span className="ml-2 font-sans text-[15px] font-normal text-ink-soft">
              ({state.appointments.length})
            </span>
          )}
        </h2>

        <div className="mt-6">
          {state.status === "loading" && (
            <p role="status" className="text-sm text-ink-soft">
              Loading appointments…
            </p>
          )}

          {state.status === "error" && (
            <ErrorMessage
              message={state.message}
              onRetry={state.canRetry ? retry : undefined}
            />
          )}

          {state.status === "loaded" &&
            (state.appointments.length === 0 ? (
              <p className="text-sm text-ink-soft">
                No upcoming appointments.
              </p>
            ) : (
              <AppointmentsBrowser
                appointments={state.appointments}
                onCancel={openCancelDialog}
              />
            ))}
        </div>
      </section>

      {pendingCancel && (
        <CancelAppointmentDialog
          appointment={pendingCancel}
          cancelling={cancelling}
          error={cancelError}
          onConfirm={handleConfirmCancel}
          onClose={closeCancelDialog}
        />
      )}
    </main>
  );
}
