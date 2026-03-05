import React from 'react';
import { clsx } from 'clsx';
import { AppButton } from './AppButton';

export interface SegmentedPillOption<T extends string> {
  value: T;
  label: string;
}

interface AppSegmentedPillsProps<T extends string> {
  options: SegmentedPillOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export const AppSegmentedPills = <T extends string>({
  options,
  value,
  onChange,
  className,
}: AppSegmentedPillsProps<T>) => {
  return (
    <div
      className={clsx(
        'flex flex-wrap gap-2 p-1 bg-bg-base/50 rounded-xl border border-border-default',
        className,
      )}
    >
      {options.map((option) => (
        <AppButton
          key={option.value}
          onClick={() => onChange(option.value)}
          variant="unstyled"
          className={clsx(
            'px-3 py-2 text-xs font-bold rounded-lg transition-all',
            value === option.value
              ? 'bg-bg-surface text-text-primary shadow-sm ring-1 ring-white/10'
              : 'text-text-muted hover:text-text-primary hover:bg-interactive-hover',
          )}
        >
          {option.label}
        </AppButton>
      ))}
    </div>
  );
};

export default AppSegmentedPills;
