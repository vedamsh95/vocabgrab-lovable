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
}

export const AppTabs: React.FC<AppTabsProps> = ({ items, activeId, onChange, className }) => {
  return (
    <div className={`flex items-center gap-2 overflow-x-auto ${className || ''}`.trim()}>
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
              'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border whitespace-nowrap transition-colors',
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
