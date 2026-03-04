import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { OVERLAY_Z_INDEX } from './overlayZIndex';
import { useOverlayA11y } from './useOverlayA11y';

interface AppModalProps {
  isOpen: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  backdropClassName?: string;
  contentClassName?: string;
  closeOnBackdrop?: boolean;
}

export const AppModal: React.FC<AppModalProps> = ({
  isOpen,
  onClose,
  children,
  className,
  backdropClassName,
  contentClassName,
  closeOnBackdrop = true,
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useOverlayA11y({
    isOpen,
    onClose,
    containerRef: contentRef,
  });

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={clsx('fixed inset-0 flex items-center justify-center p-4', className)}
      style={{ zIndex: OVERLAY_Z_INDEX.modal }}
    >
      <div
        className={clsx('absolute inset-0 bg-bg-base/80 backdrop-blur-sm', backdropClassName)}
        onClick={closeOnBackdrop ? onClose : undefined}
      />
      <div
        ref={contentRef}
        className={clsx('relative w-full', contentClassName)}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
};
