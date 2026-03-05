import React from 'react';
import { clsx } from 'clsx';
import { ChevronDown, ChevronUp, Waves } from 'lucide-react';
import { AppButton } from './AppButton';

interface AppCardProps {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'prosody';
  title?: string;
  subtitle?: string;
  badge?: string;
  collapsible?: boolean;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  headerClassName?: string;
  bodyClassName?: string;
}

const cardSizeClasses: Record<NonNullable<AppCardProps['size']>, string> = {
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-3xl',
};

const cardVariantClasses: Record<NonNullable<AppCardProps['variant']>, string> = {
  default: 'bg-bg-surface border border-border-default',
  prosody:
    'relative overflow-hidden border border-border-default bg-bg-surface/95 shadow-[0_8px_30px_rgba(0,0,0,0.12)]',
};

export const AppCard: React.FC<AppCardProps> = ({
  children,
  className,
  size = 'md',
  variant = 'default',
  title,
  subtitle,
  badge,
  collapsible = false,
  collapsed = false,
  onToggleCollapse,
  headerClassName,
  bodyClassName,
}) => {
  const hasHeader = Boolean(title || subtitle || badge || collapsible);

  return (
    <div className={clsx(cardVariantClasses[variant], cardSizeClasses[size], className)}>
      {variant === 'prosody' ? (
        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-primary/15 blur-2xl" />
      ) : null}

      {hasHeader ? (
        <div
          className={clsx(
            'relative z-10 p-4 md:p-5 border-b border-border-subtle',
            headerClassName,
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              {title ? (
                <div className="flex items-center gap-2">
                  {variant === 'prosody' ? <Waves size={16} className="text-primary" /> : null}
                  <h3 className="text-base md:text-lg font-bold text-text-primary truncate">
                    {title}
                  </h3>
                </div>
              ) : null}
              {subtitle ? <p className="mt-1 text-sm text-text-muted">{subtitle}</p> : null}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {badge ? (
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest bg-bg-elevated border border-border-default text-text-muted">
                  {badge}
                </span>
              ) : null}

              {collapsible ? (
                <AppButton
                  variant="ghost"
                  className="h-8 w-8 rounded-lg border border-border-default bg-bg-elevated hover:bg-bg-elevated-hover"
                  onClick={onToggleCollapse}
                  aria-label={collapsed ? 'Expand panel' : 'Collapse panel'}
                >
                  {collapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                </AppButton>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {!collapsed ? (
        <div className={clsx(hasHeader ? 'relative z-10 p-4 md:p-5' : undefined, bodyClassName)}>
          {children}
        </div>
      ) : null}
    </div>
  );
};

export default AppCard;
