import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
      <button className="btn-secondary px-3" disabled={page <= 1} onClick={() => onPageChange(page - 1)} title="Previous page">
        <ChevronLeft className="h-4 w-4" />
      </button>
      {Array.from({ length: totalPages }).map((_, index) => {
        const pageNumber = index + 1;
        return (
          <button
            key={pageNumber}
            className={pageNumber === page ? 'btn-primary px-4' : 'btn-secondary px-4'}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </button>
        );
      })}
      <button className="btn-secondary px-3" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} title="Next page">
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

