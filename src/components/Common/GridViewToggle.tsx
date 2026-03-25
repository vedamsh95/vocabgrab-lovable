import React from 'react';
import { LayoutGrid, List } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { clsx } from 'clsx';

export const GridViewToggle: React.FC = () => {
  const { mobileViewMode, setMobileViewMode } = useUIStore();

  return (
    <div className="flex bg-bg-surface p-1 rounded-xl border border-border-default sm:hidden">
      <button
        onClick={() => setMobileViewMode('list')}
        className={clsx(
          'p-1.5 rounded-lg transition-all',
          mobileViewMode === 'list' 
            ? 'bg-primary/10 text-primary shadow-sm' 
            : 'text-text-muted hover:text-text-primary'
        )}
        title="List View"
      >
        <List size={16} />
      </button>
      <button
        onClick={() => setMobileViewMode('grid')}
        className={clsx(
          'p-1.5 rounded-lg transition-all',
          mobileViewMode === 'grid' 
            ? 'bg-primary/10 text-primary shadow-sm' 
            : 'text-text-muted hover:text-text-primary'
        )}
        title="Grid View"
      >
        <LayoutGrid size={16} />
      </button>
    </div>
  );
};
