import { useEffect, useRef } from 'react';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/* Reference-counted so a confirm dialog stacked on top of a detail dialog
   doesn't unlock the page when the top one closes. */
let scrollLocks = 0;

const lockScroll = () => {
  scrollLocks += 1;
  document.body.classList.add('no-scroll');
};

const releaseScroll = () => {
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.body.classList.remove('no-scroll');
};

/**
 * Modal behaviour in one place: Escape to close, the page behind locked from
 * scrolling, focus moved into the dialog, Tab kept inside it, and focus
 * returned to whatever opened it on close.
 *
 * Attach the returned ref to the dialog element:
 *
 *   const dialogRef = useModal(Boolean(item), close);
 *   ...
 *   <div className="user-modal" ref={dialogRef} role="dialog" aria-modal="true">
 */
export const useModal = <T extends HTMLElement = HTMLDivElement>(open: boolean, onClose: () => void) => {
  const dialogRef = useRef<T>(null);
  // Keep the latest onClose without re-running the effect (and stealing focus)
  // every time the parent re-renders with a new closure.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    lockScroll();

    const visibleFocusable = () =>
      Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) => element.offsetParent !== null,
      );

    // Move focus into the dialog so screen readers and keyboards land there
    const first = visibleFocusable()[0];
    first?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (event.key !== 'Tab') return;

      const items = visibleFocusable();
      if (items.length === 0) return;

      const start = items[0];
      const end = items[items.length - 1];

      if (event.shiftKey && document.activeElement === start) {
        event.preventDefault();
        end.focus();
      } else if (!event.shiftKey && document.activeElement === end) {
        event.preventDefault();
        start.focus();
      }
    };

    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      releaseScroll();
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return dialogRef;
};

export default useModal;
