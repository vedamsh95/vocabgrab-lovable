import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type AdminShellProps = {
  header?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

const AdminShell: React.FC<AdminShellProps> = ({
  header,
  sidebar,
  children,
  className,
  contentClassName,
}) => {
  return (
    <div
      className={cn(
        'h-screen supports-[height:100dvh]:h-[100dvh] overflow-hidden bg-bg-base',
        className,
      )}
    >
      <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)]">
        {header ? (
          <header className="z-30 border-b border-border-default bg-bg-base/95 backdrop-blur-md px-safe pt-safe">
            {header}
          </header>
        ) : null}

        <div className="grid min-h-0 grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
          {sidebar ? (
            <aside className="hidden lg:block min-h-0 overflow-y-auto border-r border-border-default bg-bg-surface/60 pb-safe">
              {sidebar}
            </aside>
          ) : null}

          <main
            id="admin-scroll-region"
            className={cn(
              'min-h-0 overflow-y-auto overscroll-contain px-safe pb-safe',
              contentClassName,
            )}
          >
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminShell;
