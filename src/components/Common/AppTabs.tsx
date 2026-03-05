import React from 'react';
import { AppButton } from './AppButton';

export interface AppTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
}

interface AppTabsProps {
  items: AppTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const tabSizeClasses: Record<NonNullable<AppTabsProps['size']>, string> = {
  sm: 'gap-1.5 px-2.5 py-1 text-[11px] rounded-md',
  md: 'gap-2 px-3 py-1.5 text-xs rounded-lg',
  lg: 'gap-2.5 px-4 py-2 text-sm rounded-xl',
};

export const AppTabs: React.FC<AppTabsProps> = ({
  items,
  activeId,
  onChange,
  className,
  size = 'md',
}) => {
  return (
    <div
      className={`flex items-center ${size === 'lg' ? 'gap-3' : 'gap-2'} overflow-x-auto ${className || ''}`.trim()}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <AppButton
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            disabled={item.disabled}
            variant="unstyled"
            className={[
              'flex items-center font-bold border whitespace-nowrap transition-colors',
              tabSizeClasses[size],
              isActive
                ? 'bg-primary/15 border-primary/30 text-primary'
                : 'bg-bg-elevated border-border-default text-text-muted hover:text-text-primary hover:bg-bg-elevated-hover',
              item.disabled ? 'opacity-50 cursor-not-allowed' : '',
            ]
              .join(' ')
              .trim()}
          >
            {item.icon ? item.icon : null}
            {item.label}
          </AppButton>
        );
      })}
    </div>
  );
};

export default AppTabs;
