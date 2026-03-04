import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type StandardAppShellProps = {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

const StandardAppShell: React.FC<StandardAppShellProps> = ({
  header,
  footer,
  children,
  className,
  contentClassName,
}) => {
  const hasHeader = Boolean(header);
  const hasFooter = Boolean(footer);

  return (
    <div
      className={cn(
        'grid overflow-hidden bg-bg-base text-text-secondary',
        'h-screen supports-[height:100dvh]:h-[100dvh]',
        className,
      )}
      style={{
        gridTemplateRows: `${hasHeader ? 'auto ' : ''}minmax(0, 1fr)${hasFooter ? ' auto' : ''}`,
      }}
    >
      {hasHeader ? (
        <header className="z-30 border-b border-border-default bg-bg-base/95 backdrop-blur-md px-safe pt-safe">
          {header}
        </header>
      ) : null}

      <main
        id="app-scroll-region"
        className={cn(
          'min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]',
          'px-safe pb-[calc(5.5rem+var(--safe-bottom))] lg:pb-safe',
          contentClassName,
        )}
      >
        {children}
      </main>

      {hasFooter ? (
        <footer className="z-30 border-t border-border-default bg-bg-base/95 backdrop-blur-md px-safe pb-safe">
          {footer}
        </footer>
      ) : null}
    </div>
  );
};

export default StandardAppShell;
