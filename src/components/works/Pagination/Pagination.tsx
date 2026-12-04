import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  totalPages,
  currentPage,
  onPageChange,
}: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex items-center justify-center gap-2 mt-14">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hairline)] text-[var(--ink-primary)] disabled:opacity-30 transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
        aria-label="Previous page"
      >
        <FiChevronLeft size={18} aria-hidden="true" />
      </button>

      <div className="flex border border-[var(--hairline)] divide-x divide-[var(--hairline)]">
        {pages.map((page) => (
          <button
            type="button"
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-10 h-10 text-sm font-semibold tabular-nums transition-[background-color,color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer ${
              page === currentPage
                ? "bg-[var(--ink-primary)] text-[var(--bg-base)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--accent)]"
            }`}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="inline-flex h-10 w-10 items-center justify-center border border-[var(--hairline)] text-[var(--ink-primary)] disabled:opacity-30 transition-[border-color,color] duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] cursor-pointer"
        aria-label="Next page"
      >
        <FiChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
