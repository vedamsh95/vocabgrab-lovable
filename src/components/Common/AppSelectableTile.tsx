import React from 'react';
import { clsx } from 'clsx';
import { AppButton } from './AppButton';

export interface AppSelectableTileProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  selected?: boolean;
  onClick?: () => void;
  tone?: 'primary' | 'info' | 'warning';
  className?: string;
}

const toneStyles: Record<
  NonNullable<AppSelectableTileProps['tone']>,
  { selected: string; glow: string; icon: string }
> = {
  primary: {
    selected:
      'bg-gradient-to-br from-primary/20 to-emerald-500/10 border-primary/50 text-text-primary shadow-lg',
    glow: 'bg-primary',
    icon: 'bg-primary/20 text-primary',
  },
  info: {
    selected:
      'bg-gradient-to-br from-info/20 to-blue-500/10 border-info/50 text-text-primary shadow-lg',
    glow: 'bg-info',
    icon: 'bg-info/20 text-info',
  },
  warning: {
    selected:
      'bg-gradient-to-br from-warning/20 to-orange-500/10 border-warning/50 text-text-primary shadow-lg',
    glow: 'bg-warning',
    icon: 'bg-warning/20 text-warning',
  },
};

export const AppSelectableTile: React.FC<AppSelectableTileProps> = ({
  icon,
  title,
  description,
  selected = false,
  onClick,
  tone = 'primary',
  className,
}) => {
  const style = toneStyles[tone];

  return (
    <AppButton
      onClick={onClick}
      variant="unstyled"
      className={clsx(
        'relative w-full p-4 rounded-2xl border-2 transition-all overflow-hidden text-left',
        selected
          ? style.selected
          : 'bg-bg-surface border-border-default text-text-muted hover:bg-bg-elevated hover:border-border-strong',
        className,
      )}
    >
      {selected && (
        <div
          className={clsx(
            'absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-20',
            style.glow,
          )}
        />
      )}
      <div className="relative z-10">
        <div className="flex items-center gap-2.5 mb-1.5">
          {icon && (
            <div
              className={clsx(
                'p-1.5 rounded-lg',
                selected ? style.icon : 'bg-bg-elevated text-text-muted',
              )}
            >
              {icon}
            </div>
          )}
          <span className="font-bold text-sm">{title}</span>
        </div>
        {description && <p className="text-xs opacity-75 leading-tight">{description}</p>}
      </div>
    </AppButton>
  );
};

export default AppSelectableTile;
