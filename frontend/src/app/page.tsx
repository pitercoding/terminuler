"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AppointmentForm,
  type CustomerDetails,
} from "@/components/AppointmentForm";
import { BrandMark } from "@/components/BrandMark";
import { AppointmentSuccess } from "@/components/AppointmentSuccess";
import { DateSelector } from "@/components/DateSelector";
import { ErrorMessage } from "@/components/ErrorMessage";
import { StepCard } from "@/components/StepCard";
import { focusRingClassName } from "@/components/styles";
import {
  TimeSlotGrid,
  TimeSlotGridSkeleton,
} from "@/components/TimeSlotGrid";
import { getTodayDate, noSlotsHint } from "@/lib/date";
import { scrollIntoView } from "@/lib/scroll";
import {
  AppointmentApiError,
  createAppointment,
  getAvailableSlots,
  type Appointment,
  type AvailabilityResponse,
  type AvailableSlot,
} from "@/services/appointmentService";

const emptyCustomer: CustomerDetails = {
  name: "",
  phone: "",
  email: "",
};

const availabilityErrorMessage =
  "Unable to load available times. Please try again.";

const conflictMessage =
  "This time slot is no longer available. Please choose another time.";

const bookingErrorMessage =
  "We couldn't confirm your appointment. Please try again.";

/**
 * Returns the message shown when a booking fails. Validation errors (400)
 * explain what to fix, so the API message is shown; a rate limit (429) asks
 * to wait, since retrying at once fails again; anything else gets a generic
 * message instead of technical details.
 */
function bookingFailureMessage(err: unknown): string {
  if (err instanceof AppointmentApiError && err.status === 400) {
    return `${err.message.charAt(0).toUpperCase()}${err.message.slice(1)}.`;
  }

  if (err instanceof AppointmentApiError && err.status === 429) {
    return "Too many booking attempts. Please wait a minute and try again.";
  }

  return bookingErrorMessage;
}

export default function Home() {
  const [date, setDate] = useState("");
  const [availability, setAvailability] =
    useState<AvailabilityResponse | null>(null);
  const [selectedSlot, setSelectedSlot] =
    useState<AvailableSlot | null>(null);

  // Kept here rather than in the form so the details survive when the form
  // is hidden, for example after a 409 conflict clears the selected slot.
  const [customer, setCustomer] = useState<CustomerDetails>(emptyCustomer);
  const [createdAppointment, setCreatedAppointment] =
    useState<Appointment | null>(null);

  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  // Each error is shown next to the step it belongs to.
  const [availabilityError, setAvailabilityError] = useState<string | null>(
    null,
  );
  const [conflictError, setConflictError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Availability is fetched on every date change, so responses can arrive
  // out of order. Only the response of the latest request is applied.
  const latestAvailabilityRequest = useRef(0);

  // After a conflict the form disappears, so the message above the time
  // slots is brought into view; on small screens it would be off-screen.
  const conflictRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (conflictError) {
      scrollIntoView(conflictRef.current, "center");
    }
  }, [conflictError]);

  async function loadAvailability(forDate: string) {
    const requestId = ++latestAvailabilityRequest.current;

    setAvailability(null);
    setAvailabilityError(null);
    setIsLoadingAvailability(true);

    try {
      const data = await getAvailableSlots(forDate);

      if (requestId === latestAvailabilityRequest.current) {
        setAvailability(data);
      }
    } catch {
      if (requestId === latestAvailabilityRequest.current) {
        setAvailabilityError(availabilityErrorMessage);
      }
    } finally {
      if (requestId === latestAvailabilityRequest.current) {
        setIsLoadingAvailability(false);
      }
    }
  }

  function handleDateChange(newDate: string) {
    setDate(newDate);
    setSelectedSlot(null);
    setConflictError(null);
    setBookingError(null);

    if (!newDate) {
      // Discard any request still in flight for the previous date.
      latestAvailabilityRequest.current++;
      setAvailability(null);
      setAvailabilityError(null);
      setIsLoadingAvailability(false);
      return;
    }

    void loadAvailability(newDate);
  }

  function handleSlotSelect(slot: AvailableSlot) {
    setSelectedSlot(slot);
    setConflictError(null);
    setBookingError(null);
  }

  function handleChangeTime() {
    setSelectedSlot(null);
    setBookingError(null);
  }

  async function handleSubmit() {
    if (!selectedSlot) {
      return;
    }

    // The inputs are required, but a value made only of spaces passes the
    // browser's validation.
    if (
      !customer.name.trim() ||
      !customer.phone.trim() ||
      !customer.email.trim()
    ) {
      setBookingError("Please fill in your name, email and phone.");
      return;
    }

    setBookingError(null);
    setIsBooking(true);

    try {
      const appointment = await createAppointment({
        appointment_date: date,
        start_time: selectedSlot.start_time,
        end_time: selectedSlot.end_time,
        customer_name: customer.name.trim(),
        customer_phone: customer.phone.trim(),
        customer_email: customer.email.trim(),
      });

      setCreatedAppointment(appointment);
    } catch (err) {
      if (err instanceof AppointmentApiError && err.status === 409) {
        // The slot was taken by someone else: go back to the time slots,
        // which are reloaded so the taken slot disappears.
        setSelectedSlot(null);
        setConflictError(conflictMessage);
        void loadAvailability(date);
        return;
      }

      setBookingError(bookingFailureMessage(err));
    } finally {
      setIsBooking(false);
    }
  }

  function handleBookAnother() {
    // Discard any availability request still in flight.
    latestAvailabilityRequest.current++;

    setDate("");
    setAvailability(null);
    setSelectedSlot(null);
    setCustomer(emptyCustomer);
    setCreatedAppointment(null);
    setIsLoadingAvailability(false);
    setAvailabilityError(null);
    setConflictError(null);
    setBookingError(null);

    window.scrollTo({ top: 0 });
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-6 sm:py-8">
      <nav className="mb-10 flex items-center justify-between gap-4">
        <BrandMark />

        {/* Only navigates: the proxy shows the Clerk sign-in when needed. */}
        <Link
          href="/admin"
          className={`flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-forest px-4 text-[15px] font-semibold text-forest transition-colors hover:bg-forest/10 ${focusRingClassName}`}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
            <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
          </svg>
          Admin
        </Link>
      </nav>

      {!createdAppointment && (
        <header className="mb-8 text-center">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-[42px] sm:leading-[1.1]">
            Book your appointment
          </h1>
          <p className="mt-3 text-base text-ink-soft sm:text-[17px]">
            Choose a date and a convenient time for your visit.
          </p>
          <p className="mx-auto mt-4 max-w-md rounded-[10px] bg-clay-soft px-4 py-2.5 text-sm text-clay">
            This is a portfolio demo. Please use made-up contact details.
          </p>
        </header>
      )}

      {createdAppointment ? (
        <AppointmentSuccess
          appointment={createdAppointment}
          onBookAnother={handleBookAnother}
        />
      ) : (
        <div className="space-y-6">
          <StepCard step={1} title="Choose a date">
            <DateSelector
              date={date}
              disabled={isBooking}
              onDateChange={handleDateChange}
            />

            {conflictError && (
              <div ref={conflictRef} className="mt-6">
                <ErrorMessage message={conflictError} />
              </div>
            )}

            {availabilityError && (
              <div className="mt-6">
                <ErrorMessage
                  message={availabilityError}
                  onRetry={() => void loadAvailability(date)}
                />
              </div>
            )}

            {isLoadingAvailability && <TimeSlotGridSkeleton />}

            {availability && (
              <TimeSlotGrid
                slots={availability.available_slots}
                selectedSlot={selectedSlot}
                disabled={isBooking}
                emptyHint={noSlotsHint(availability.date, getTodayDate())}
                onSelect={handleSlotSelect}
              />
            )}
          </StepCard>

          {selectedSlot && (
            <StepCard step={2} title="Your information">
              <AppointmentForm
                date={date}
                slot={selectedSlot}
                customer={customer}
                error={bookingError}
                isSubmitting={isBooking}
                onCustomerChange={setCustomer}
                onChangeTime={handleChangeTime}
                onSubmit={handleSubmit}
              />
            </StepCard>
          )}
        </div>
      )}
    </main>
  );
}
