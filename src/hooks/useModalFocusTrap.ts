import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');
const openDialogs: HTMLElement[] = [];

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => el.tabIndex >= 0 && !el.matches(':disabled') && !el.closest('[inert]') &&
      el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible'
  );
}

interface UseModalFocusTrapOptions {
  open: boolean;
  onClose: () => void;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

/**
 * Accessible modal keyboard manager:
 * - Moves keyboard focus inside dialog on open
 * - Traps Tab / Shift+Tab within dialog focusable elements
 * - Closes dialog on Escape
 * - Restores focus to the triggering element on close
 */
export function useModalFocusTrap<T extends HTMLElement = HTMLDivElement>({
  open,
  onClose,
  initialFocusRef,
}: UseModalFocusTrapOptions) {
  const containerRef = useRef<T>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const container = containerRef.current;
    if (!open || !container) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const isTopDialog = () => openDialogs[openDialogs.length - 1] === container;
    openDialogs.push(container);

    const focusInside = () => {
      if (initialFocusRef?.current && container.contains(initialFocusRef.current)) {
        initialFocusRef.current.focus();
        return;
      }
      (getFocusableElements(container)[0] ?? container).focus();
    };
    const focusTimer = window.requestAnimationFrame(() => {
      if (isTopDialog() && !container.contains(document.activeElement)) focusInside();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isTopDialog() || e.defaultPrevented) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab') return;

      const focusables = getFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (!active || active === first || !focusables.includes(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !focusables.includes(active)) {
        e.preventDefault();
        first.focus();
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (isTopDialog() && event.target instanceof Node && !container.contains(event.target)) {
        focusInside();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('focusin', handleFocusIn);

    return () => {
      const wasTopDialog = isTopDialog();
      openDialogs.splice(openDialogs.lastIndexOf(container), 1);
      window.cancelAnimationFrame(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('focusin', handleFocusIn);
      if (wasTopDialog && previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, initialFocusRef]);

  return containerRef;
}
