import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { HEADER_SHELL_CHROME_CLASS } from './headerStyles';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type ImmersiveShellProps = {
  topBar?: React.ReactNode;
  bottomBar?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
};

const ImmersiveShell: React.FC<ImmersiveShellProps> = ({
  topBar,
  bottomBar,
  children,
  className,
  contentClassName,
}) => {
  const hasTopBar = Boolean(topBar);
  const hasBottomBar = Boolean(bottomBar);

  return (
    <div
      className={cn(
        'grid overflow-hidden bg-bg-base text-text-secondary',
        'h-screen supports-[height:100dvh]:h-[100dvh]',
        className,
      )}
      style={{
        gridTemplateRows: `${hasTopBar ? 'auto ' : ''}minmax(0, 1fr)${hasBottomBar ? ' auto' : ''}`,
      }}
    >
      {hasTopBar ? <header className={HEADER_SHELL_CHROME_CLASS}>{topBar}</header> : null}

      <main
        id="immersive-scroll-region"
        className={cn(
          'min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]',
          'px-safe',
          hasBottomBar ? 'pb-safe' : 'pb-[calc(5.5rem+var(--safe-bottom))] lg:pb-safe',
          contentClassName,
        )}
      >
        {children}
      </main>

      {hasBottomBar ? (
        <div
          className="z-40 px-safe pb-safe"
          style={{ paddingBottom: 'max(var(--safe-bottom), 0px)' }}
        >
          {bottomBar}
        </div>
      ) : null}
    </div>
  );
};

export default ImmersiveShell;
