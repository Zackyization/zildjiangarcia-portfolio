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
    <div className="flex items-center justify-center gap-3 mt-12">
      <button
        type="button"
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass text-primary-text disabled:opacity-30 hover:border-primary/50 transition-colors cursor-pointer"
        aria-label="Previous page"
      >
        <FiChevronLeft size={18} aria-hidden="true" />
      </button>

      <div className="flex gap-2">
        {pages.map((page) => (
          <button
            type="button"
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-10 h-10 rounded-full font-outfit text-sm font-bold transition-all cursor-pointer ${
              page === currentPage
                ? "bg-primary text-white shadow-[0_8px_20px_var(--primary-glow)]"
                : "liquid-glass text-secondary-text hover:text-primary-text"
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
        className="inline-flex h-10 w-10 items-center justify-center rounded-full liquid-glass text-primary-text disabled:opacity-30 hover:border-primary/50 transition-colors cursor-pointer"
        aria-label="Next page"
      >
        <FiChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
