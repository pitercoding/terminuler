import type { AppointmentStatus } from "@/services/appointmentService";

const statusBadges: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  confirmed: {
    label: "Confirmed",
    className: "bg-teal-50 text-teal-700 ring-teal-600/20",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-slate-100 text-slate-600 ring-slate-500/20",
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
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${badge.className}`}
    >
      {badge.label}
    </span>
  );
}
