import React from 'react';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const titleSizeClasses: Record<NonNullable<AppHeaderProps['size']>, string> = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
};

const subtitleSizeClasses: Record<NonNullable<AppHeaderProps['size']>, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-lg',
};

const gapSizeClasses: Record<NonNullable<AppHeaderProps['size']>, string> = {
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-5',
};

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  leading,
  actions,
  className,
  size = 'md',
}) => {
  return (
    <header className={className}>
      <div className={`flex items-start justify-between ${gapSizeClasses[size]}`}>
        <div className={`flex items-start min-w-0 ${size === 'lg' ? 'gap-4' : 'gap-3'}`}>
          {leading ? <div className="shrink-0 mt-1">{leading}</div> : null}
          <div className="min-w-0">
            <h1 className={`${titleSizeClasses[size]} font-bold text-text-primary truncate`}>
              {title}
            </h1>
            {subtitle ? (
              <p className={`${subtitleSizeClasses[size]} text-text-muted mt-1`}>{subtitle}</p>
            ) : null}
          </div>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
    </header>
  );
};

export default AppHeader;
