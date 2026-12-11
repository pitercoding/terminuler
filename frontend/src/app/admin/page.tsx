"use client";

import { SignOutButton } from "@clerk/nextjs";
import Link from "next/link";
import { useState } from "react";
import { AppointmentsBrowser } from "@/components/admin/AppointmentsBrowser";
import { CancelAppointmentDialog } from "@/components/admin/CancelAppointmentDialog";
import { ErrorMessage } from "@/components/ErrorMessage";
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
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-14">
      <nav className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="rounded-lg py-2.5 text-sm font-medium text-slate-600 transition-colors hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <span aria-hidden="true">←</span> Back to booking
        </Link>

        {/* Clerk ends the session; /admin then shows the sign-in again. */}
        <SignOutButton redirectUrl="/admin">
          <button
            type="button"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            Logout
          </button>
        </SignOutButton>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
          Admin Dashboard
        </h1>
        <p className="mt-2 text-slate-600">
          Upcoming appointments, from today onwards.
        </p>
      </header>

      <section
        aria-labelledby="appointments-heading"
        aria-busy={state.status === "loading"}
        className="mt-8 rounded-2xl border border-slate-200 bg-white px-4 py-6 shadow-sm sm:p-8"
      >
        <h2
          id="appointments-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Appointments
          {state.status === "loaded" && (
            <span className="ml-2 text-sm font-normal text-slate-500">
              ({state.appointments.length})
            </span>
          )}
        </h2>

        <div className="mt-6">
          {state.status === "loading" && (
            <p role="status" className="text-sm text-slate-500">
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
              <p className="text-sm text-slate-500">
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
