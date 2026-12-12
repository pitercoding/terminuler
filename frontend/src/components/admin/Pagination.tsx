import { secondaryButtonClassName } from "@/components/styles";

const buttonClassName = `min-h-11 py-2 text-sm max-sm:px-3 aria-disabled:cursor-not-allowed aria-disabled:opacity-60 aria-disabled:hover:bg-transparent ${secondaryButtonClassName}`;

/**
 * Previous and next buttons around the current page. At either end a button
 * is only marked aria-disabled: a disabled one would drop the focus of a
 * keyboard user who just reached that end.
 */
export function Pagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <nav
      aria-label="Appointment pages"
      className="mt-6 flex items-center justify-between gap-2"
    >
      <button
        type="button"
        aria-disabled={page === 1}
        onClick={() => page > 1 && onPageChange(page - 1)}
        className={buttonClassName}
      >
        Previous
      </button>

      <p role="status" className="whitespace-nowrap text-center text-sm text-ink-soft">
        Page {page} of {pageCount}
      </p>

      <button
        type="button"
        aria-disabled={page === pageCount}
        onClick={() => page < pageCount && onPageChange(page + 1)}
        className={buttonClassName}
      >
        Next
      </button>
    </nav>
  );
}
