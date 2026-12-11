// Shared class names, so the buttons and fields of every page look alike.

export const focusRingClassName =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";

// Shared by every text-like input so the date picker and the form fields
// look the same.
export const inputClassName =
  "mt-1.5 block min-h-12 w-full rounded-xl border-[1.5px] border-line-strong bg-white px-4 py-2.5 text-ink shadow-sm placeholder:text-ink-soft/70 focus:border-forest focus:outline-none focus:ring-4 focus:ring-sage/35";

export const labelClassName = "block text-sm font-semibold text-ink";

export const primaryButtonClassName = `rounded-xl bg-forest px-5 py-3 font-semibold text-cream shadow-sm transition-colors hover:bg-forest-dark ${focusRingClassName} disabled:cursor-not-allowed disabled:opacity-60`;

export const secondaryButtonClassName = `rounded-xl border-[1.5px] border-forest px-5 py-3 font-semibold text-forest transition-colors hover:bg-forest/10 ${focusRingClassName} disabled:cursor-not-allowed disabled:opacity-60`;

// A card, such as a step of the booking or the appointments of the admin.
export const cardClassName =
  "rounded-2xl border border-line bg-card shadow-sm";
