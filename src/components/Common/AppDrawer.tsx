import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';
import { OVERLAY_Z_INDEX } from './overlayZIndex';
import { useOverlayA11y } from './useOverlayA11y';

type DrawerAnchor = 'bottom' | 'right';

interface AppDrawerProps {
  isOpen: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  backdropClassName?: string;
  contentClassName?: string;
  closeOnBackdrop?: boolean;
  anchor?: DrawerAnchor;
}

export const AppDrawer: React.FC<AppDrawerProps> = ({
  isOpen,
  onClose,
  children,
  className,
  backdropClassName,
  contentClassName,
  closeOnBackdrop = true,
  anchor = 'bottom',
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useOverlayA11y({
    isOpen,
    onClose,
    containerRef: contentRef,
  });

  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className={clsx('fixed inset-0', className)} style={{ zIndex: OVERLAY_Z_INDEX.drawer }}>
      <div
        className={clsx('absolute inset-0 bg-bg-overlay backdrop-blur-sm', backdropClassName)}
        onClick={closeOnBackdrop ? onClose : undefined}
      />
      <div
        ref={contentRef}
        className={clsx(
          'absolute',
          anchor === 'bottom' ? 'bottom-0 left-0 right-0' : 'top-0 right-0 bottom-0',
          contentClassName,
        )}
        style={{ zIndex: OVERLAY_Z_INDEX.drawerContent }}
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
