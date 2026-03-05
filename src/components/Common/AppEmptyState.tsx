import React from 'react';
import { Layout } from 'lucide-react';

interface AppEmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ComponentType<any>;
  actions?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const shellSizeClasses: Record<NonNullable<AppEmptyStateProps['size']>, string> = {
  sm: 'p-5',
  md: 'p-8',
  lg: 'p-10',
};

const containerSizeClasses: Record<NonNullable<AppEmptyStateProps['size']>, string> = {
  sm: 'max-w-sm rounded-2xl p-5 gap-4',
  md: 'max-w-md rounded-3xl p-8 gap-6',
  lg: 'max-w-lg rounded-3xl p-10 gap-7',
};

const iconShellSizeClasses: Record<NonNullable<AppEmptyStateProps['size']>, string> = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-24 h-24',
};

const titleSizeClasses: Record<NonNullable<AppEmptyStateProps['size']>, string> = {
  sm: 'text-xl',
  md: 'text-2xl',
  lg: 'text-3xl',
};

const iconPixelSize: Record<NonNullable<AppEmptyStateProps['size']>, number> = {
  sm: 28,
  md: 40,
  lg: 48,
};

export const AppEmptyState: React.FC<AppEmptyStateProps> = ({
  title = 'Nothing here yet...',
  message,
  icon: Icon = Layout,
  actions,
  className,
  size = 'md',
}) => {
  return (
    <div
      className={`h-full w-full flex flex-col items-center justify-center text-center ${shellSizeClasses[size]} ${className || ''}`.trim()}
    >
      <div
        className={`w-full bg-bg-base/50 border border-border-default backdrop-blur-xl flex flex-col items-center ${containerSizeClasses[size]}`}
      >
        <div
          className={`${iconShellSizeClasses[size]} rounded-full bg-bg-elevated flex items-center justify-center text-text-muted mb-2`}
        >
          <Icon size={iconPixelSize[size]} />
        </div>

        <div className="space-y-2">
          <h3 className={`${titleSizeClasses[size]} font-bold text-text-primary`}>{title}</h3>
          {message ? <p className="text-text-muted">{message}</p> : null}
        </div>

        {actions ? <div className="flex flex-col w-full gap-3 mt-4">{actions}</div> : null}
      </div>
    </div>
  );
};

export default AppEmptyState;
