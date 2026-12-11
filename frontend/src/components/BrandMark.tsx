/** The product name with its logo, shared by the booking page and the admin. */
export function BrandMark() {
  return (
    <p className="flex items-center gap-2.5 font-display text-[22px] font-semibold tracking-tight text-ink">
      <span
        aria-hidden="true"
        className="flex size-9 items-center justify-center rounded-[10px] bg-forest"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 text-[#edd9c5]"
        >
          <rect x="3.5" y="5" width="17" height="15" rx="3" />
          <path d="M3.5 10h17M8 3v4M16 3v4" />
        </svg>
      </span>
      Terminuler
    </p>
  );
}
