import type { AppointmentStatus } from "@/services/appointmentService";

const statusBadges: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  confirmed: {
    label: "Confirmed",
    className: "bg-moss text-forest-dark ring-forest/20",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-clay-soft text-clay ring-clay/20",
  },
};

// Shown for a status this page does not know, e.g. from an outdated API,
// instead of breaking the whole table.
const unknownStatusBadge = {
  label: "Unknown",
  className: "bg-amber-50 text-amber-800 ring-amber-600/20",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const badge = statusBadges[status] ?? unknownStatusBadge;

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-bold ring-1 ring-inset ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}
