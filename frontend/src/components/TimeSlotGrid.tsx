import { useEffect, useState } from "react";
import type { AvailableSlot } from "@/services/appointmentService";

interface TimeSlotGridProps {
  slots: AvailableSlot[];
  selectedSlot: AvailableSlot | null;
  disabled: boolean;
  /** Shown when there are no slots: why, or what to do next. */
  emptyHint: string;
  onSelect: (slot: AvailableSlot) => void;
}

const headingId = "available-times-heading";

const gridClassName = "mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4";

const slotClassName =
  "min-h-12 rounded-xl border-[1.5px] px-3 py-3 text-[15px] font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60";

const idleSlotClassName =
  "border-line-strong bg-white text-ink enabled:hover:border-forest enabled:hover:bg-moss";

const selectedSlotClassName =
  "border-forest bg-forest font-bold text-cream shadow-sm";

function Heading() {
  return (
    <h3 id={headingId} className="text-sm font-semibold text-ink">
      Available times
    </h3>
  );
}

export function TimeSlotGrid({
  slots,
  selectedSlot,
  disabled,
  emptyHint,
  onSelect,
}: TimeSlotGridProps) {
  return (
    <div className="mt-8">
      <Heading />

      {slots.length === 0 ? (
        <div className="mt-3 rounded-xl border border-dashed border-line-strong px-4 py-6 text-center">
          <p className="font-semibold text-ink">
            No appointments are available for this date.
          </p>
          <p className="mt-1 text-sm text-ink-soft">{emptyHint}</p>
        </div>
      ) : (
        <div role="group" aria-labelledby={headingId} className={gridClassName}>
          {slots.map((slot) => {
            const isSelected = selectedSlot?.start_time === slot.start_time;

            return (
              <button
                key={slot.start_time}
                type="button"
                onClick={() => onSelect(slot)}
                disabled={disabled}
                aria-pressed={isSelected}
                aria-label={`${slot.start_time} to ${slot.end_time}`}
                className={`${slotClassName} ${
                  isSelected ? selectedSlotClassName : idleSlotClassName
                }`}
              >
                {slot.start_time}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Longer than a normal request: past this, the API is most likely waking up
// from the sleep of its free hosting plan.
const slowLoadingDelayMs = 5_000;

/** Placeholder shown while the available times are being loaded. */
export function TimeSlotGridSkeleton() {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), slowLoadingDelayMs);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="mt-8" role="status">
      <Heading />

      <span className="sr-only">Loading available times…</span>

      <div aria-hidden="true" className={gridClassName}>
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="h-12 animate-pulse rounded-xl bg-sand"
          />
        ))}
      </div>

      {isSlow && (
        <p className="mt-3 text-sm text-ink-soft">
          The demo server is waking up. This can take up to a minute.
        </p>
      )}
    </div>
  );
}
