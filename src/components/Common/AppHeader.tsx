import React from 'react';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  leading?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  title,
  subtitle,
  leading,
  actions,
  className,
}) => {
  return (
    <header className={className}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          {leading ? <div className="shrink-0 mt-1">{leading}</div> : null}
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-text-primary truncate">{title}</h1>
            {subtitle ? <p className="text-text-muted mt-1">{subtitle}</p> : null}
          </div>
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
    </header>
  );
};

export default AppHeader;
