import React, { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  /** How many numbered buttons to show around the current page. */
  siblings?: number;
}

const GAP = 'gap' as const;
type Slot = number | typeof GAP;

/**
 * Builds a windowed page list: 1 … 4 [5] 6 … 20.
 *
 * The management screens previously rendered one button per page, so a list
 * with 40 pages produced 40 buttons that overflowed the panel on every screen
 * size. This keeps the control a fixed width no matter how large the dataset.
 */
const buildSlots = (page: number, totalPages: number, siblings: number): Slot[] => {
  // First page, last page, current page, plus `siblings` on each side, plus
  // the two gap markers — beyond this it is cheaper to render every page.
  const maxSlots = siblings * 2 + 5;
  if (totalPages <= maxSlots) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, totalPages);
  const showLeftGap = left > 2;
  const showRightGap = right < totalPages - 1;

  const slots: Slot[] = [1];
  if (showLeftGap) slots.push(GAP);

  for (let value = Math.max(left, 2); value <= Math.min(right, totalPages - 1); value += 1) {
    slots.push(value);
  }

  if (showRightGap) slots.push(GAP);
  slots.push(totalPages);

  return slots;
};

const Pagination: React.FC<PaginationProps> = ({ page, totalPages, onChange, siblings = 1 }) => {
  const slots = useMemo(() => buildSlots(page, totalPages, siblings), [page, totalPages, siblings]);

  if (totalPages <= 1) return null;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="page-btn"
        disabled={page === 1}
        onClick={() => onChange(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft />
      </button>

      {slots.map((slot, index) =>
        slot === GAP ? (
          <span key={`gap-${index}`} className="page-btn page-btn--gap" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={slot}
            type="button"
            className={`page-btn ${page === slot ? 'page-btn--active' : ''}`}
            onClick={() => onChange(slot)}
            aria-label={`Page ${slot}`}
            aria-current={page === slot ? 'page' : undefined}
          >
            {slot}
          </button>
        ),
      )}

      <button
        type="button"
        className="page-btn"
        disabled={page === totalPages}
        onClick={() => onChange(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight />
      </button>
    </nav>
  );
};

export default Pagination;
