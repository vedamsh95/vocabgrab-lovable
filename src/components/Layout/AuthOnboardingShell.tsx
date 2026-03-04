import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type AuthOnboardingShellProps = {
  top?: React.ReactNode;
  children: React.ReactNode;
  bottom?: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

const AuthOnboardingShell: React.FC<AuthOnboardingShellProps> = ({
  top,
  children,
  bottom,
  className,
  contentClassName,
}) => {
  return (
    <div
      className={cn(
        'grid h-screen supports-[height:100dvh]:h-[100dvh] overflow-hidden bg-bg-base text-text-secondary',
        className,
      )}
      style={{ gridTemplateRows: `${top ? 'auto ' : ''}minmax(0, 1fr)${bottom ? ' auto' : ''}` }}
    >
      {top ? <header className="px-safe pt-safe">{top}</header> : null}

      <main
        id="auth-scroll-region"
        className={cn(
          'min-h-0 overflow-y-auto overscroll-contain px-safe pb-safe',
          contentClassName,
        )}
      >
        {children}
      </main>

      {bottom ? <footer className="px-safe pb-safe">{bottom}</footer> : null}
    </div>
  );
};

export default AuthOnboardingShell;
