import { useEffect } from 'react';
import type { RefObject } from 'react';

let bodyScrollLockCount = 0;
let nextOverlayId = 1;
const overlayStack: number[] = [];

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'button:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const acquireBodyScrollLock = () => {
  bodyScrollLockCount += 1;
  if (bodyScrollLockCount === 1) {
    document.body.style.overflow = 'hidden';
  }

  return () => {
    bodyScrollLockCount = Math.max(0, bodyScrollLockCount - 1);
    if (bodyScrollLockCount === 0) {
      document.body.style.overflow = '';
    }
  };
};

const pushOverlay = () => {
  const id = nextOverlayId++;
  overlayStack.push(id);

  return {
    id,
    isTop: () => overlayStack[overlayStack.length - 1] === id,
    pop: () => {
      const idx = overlayStack.lastIndexOf(id);
      if (idx >= 0) overlayStack.splice(idx, 1);
    },
  };
};

const getFocusableElements = (container: HTMLElement) => {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0,
  );
};

interface OverlayA11yOptions {
  isOpen: boolean;
  onClose?: () => void;
  containerRef: RefObject<HTMLElement | null>;
}

export const useOverlayA11y = ({ isOpen, onClose, containerRef }: OverlayA11yOptions) => {
  useEffect(() => {
    if (!isOpen || typeof document === 'undefined') return;

    const overlay = pushOverlay();
    const releaseScrollLock = acquireBodyScrollLock();
    const previousActive = document.activeElement as HTMLElement | null;

    const focusInitial = () => {
      const container = containerRef.current;
      if (!container) return;

      const focusable = getFocusableElements(container);
      const initial = focusable[0] || container;
      initial.focus();
    };

    const rafId = requestAnimationFrame(focusInitial);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!overlay.isTop()) return;

      if (event.key === 'Escape' && onClose) {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const container = containerRef.current;
      if (!container) return;

      const focusable = getFocusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', handleKeyDown);
      releaseScrollLock();
      overlay.pop();

      if (previousActive && document.contains(previousActive)) {
        previousActive.focus();
      }
    };
  }, [isOpen, onClose, containerRef]);
};
