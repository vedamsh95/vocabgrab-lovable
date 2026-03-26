import React from 'react';
import { clsx } from 'clsx';
import { CheckCircle2 } from 'lucide-react';

export type ThemeColor = 'primary' | 'accent' | 'info' | 'emerald' | 'warning' | 'pink' | 'purple';

export interface ModuleCardProps {
  title: string;
  description?: string;

  themeColor?: ThemeColor;
  icon?: React.ReactNode;

  // Header Badges & Metrics
  typeBadge?: React.ReactNode; // e.g. "Story", "Collection"
  topRightMetrics?: React.ReactNode; // e.g. [{ icon: <Target/>, text: 'B1' }]
  topCenterAction?: React.ReactNode; // e.g. Cloud Sync button

  bottomTags?: string[]; // Grammar tags or Set metadata tags

  onClick?: (e: React.MouseEvent) => void;

  // Extensions
  isActive?: boolean;
  isSelected?: boolean;
  isCompleted?: boolean;
  actionButtons?: React.ReactNode; // For StudySetCard (Study, Rename, Delete)
  selectionControl?: React.ReactNode; // For StudySetCard checkboxes
  className?: string;
}

const colorMap: Record<ThemeColor, any> = {
  primary: {
    gradient: 'from-primary/10 via-primary/5 to-bg-surface',
    glow: 'bg-primary/10',
    badgeText: 'text-primary',
    badgeBorder: 'border-primary/20',
    iconBg: 'bg-primary',
    iconText: 'text-white',
    hoverBorder: 'hover:border-primary/50',
    hoverShadow: 'hover:shadow-primary/5',
    titleHover: 'group-hover:text-primary',
  },
  accent: {
    gradient: 'from-accent/10 via-accent/5 to-bg-surface',
    glow: 'bg-accent/10',
    badgeText: 'text-accent',
    badgeBorder: 'border-accent/20',
    iconBg: 'bg-accent',
    iconText: 'text-white',
    hoverBorder: 'hover:border-accent/50',
    hoverShadow: 'hover:shadow-accent/5',
    titleHover: 'group-hover:text-accent',
  },
  info: {
    gradient: 'from-info/10 via-info/5 to-bg-surface',
    glow: 'bg-info/10',
    badgeText: 'text-info',
    badgeBorder: 'border-info/20',
    iconBg: 'bg-info',
    iconText: 'text-white',
    hoverBorder: 'hover:border-info/50',
    hoverShadow: 'hover:shadow-info/5',
    titleHover: 'group-hover:text-info',
  },
  emerald: {
    gradient: 'from-emerald-500/10 via-emerald-500/5 to-bg-surface',
    glow: 'bg-emerald-500/10',
    badgeText: 'text-emerald-500',
    badgeBorder: 'border-emerald-500/20',
    iconBg: 'bg-emerald-500',
    iconText: 'text-white',
    hoverBorder: 'hover:border-emerald-500/50',
    hoverShadow: 'hover:shadow-emerald-500/5',
    titleHover: 'group-hover:text-emerald-500',
  },
  warning: {
    gradient: 'from-orange-500/10 via-orange-500/5 to-bg-surface',
    glow: 'bg-orange-500/10',
    badgeText: 'text-orange-500',
    badgeBorder: 'border-orange-500/20',
    iconBg: 'bg-orange-500',
    iconText: 'text-white',
    hoverBorder: 'hover:border-orange-500/50',
    hoverShadow: 'hover:shadow-orange-500/5',
    titleHover: 'group-hover:text-orange-500',
  },
  pink: {
    gradient: 'from-pink-500/10 via-pink-500/5 to-bg-surface',
    glow: 'bg-pink-500/10',
    badgeText: 'text-pink-500',
    badgeBorder: 'border-pink-500/20',
    iconBg: 'bg-pink-500',
    iconText: 'text-white',
    hoverBorder: 'hover:border-pink-500/50',
    hoverShadow: 'hover:shadow-pink-500/5',
    titleHover: 'group-hover:text-pink-500',
  },
  purple: {
    gradient: 'from-purple-500/10 via-purple-500/5 to-bg-surface',
    glow: 'bg-purple-500/10',
    badgeText: 'text-purple-500',
    badgeBorder: 'border-purple-500/20',
    iconBg: 'bg-purple-500',
    iconText: 'text-white',
    hoverBorder: 'hover:border-purple-500/50',
    hoverShadow: 'hover:shadow-purple-500/5',
    titleHover: 'group-hover:text-purple-500',
  },
};

const tagColors = [
  'text-blue-500 bg-blue-500/10 border-blue-500/20',
  'text-purple-500 bg-purple-500/10 border-purple-500/20',
  'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
];

export const ModuleCard: React.FC<ModuleCardProps> = ({
  title,
  description,
  typeBadge,
  themeColor = 'primary',
  icon,
  topRightMetrics,
  topCenterAction,
  bottomTags = [],
  onClick,
  isActive,
  isSelected,
  isCompleted,
  actionButtons,
  selectionControl,
  className,
}) => {
  const theme = colorMap[themeColor] || colorMap.primary;

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick?.(e as any);
        }
      }}
      className={clsx(
        'group relative bg-bg-surface border rounded-[32px] overflow-hidden hover:shadow-2xl transition-all text-left flex flex-col h-[280px] w-full active:scale-[0.98] cursor-pointer',
        isActive ? `border-${themeColor}/50 bg-${themeColor}/5` : 'border-border-default',
        isSelected ? 'ring-2 ring-info/50 bg-info/5' : '',
        theme.hoverBorder,
        theme.hoverShadow,
        className,
      )}
    >
      {/* Visual Header */}
      <div
        className={clsx(
          'h-12 bg-gradient-to-br p-2 px-4 flex items-center justify-between relative overflow-hidden shrink-0',
          theme.gradient,
        )}
      >
        <div
          className={clsx(
            'absolute -right-4 -top-4 w-24 h-24 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700',
            theme.glow,
          )}
        />

        <div className="z-10 flex flex-1 items-center gap-3 min-w-0 pr-4">
          {selectionControl && <div className="z-20 shrink-0">{selectionControl}</div>}
          {typeBadge ? (
            typeof typeBadge === 'string' ? (
              <span
                className={clsx(
                  'px-2.5 py-1 bg-bg-surface/80 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm shrink-0',
                  theme.badgeText,
                  theme.badgeBorder,
                  theme.glow,
                )}
              >
                {typeBadge}
              </span>
            ) : (
              <div className="shrink-0">{typeBadge}</div>
            )
          ) : null}

          {/* Metrics and Status appended natively inside the horizontal bar */}
          <div className="flex items-center gap-2 ml-auto">
            {topRightMetrics && (
              <div className="flex items-center gap-2 text-[10px] font-black text-text-muted uppercase tracking-wider truncate">
                {topRightMetrics}
              </div>
            )}
            {isCompleted && (
              <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <CheckCircle2 size={12} strokeWidth={3} />
                <span>Mastered</span>
              </div>
            )}
          </div>
        </div>

        {/* Top Center Action Overlay */}
        {topCenterAction && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="pointer-events-auto z-30">{topCenterAction}</div>
          </div>
        )}

        {/* Top Right Icon */}
        {icon && (
          <div
            className={clsx(
              'z-10 shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform',
              theme.iconBg,
              theme.iconText,
            )}
          >
            {icon}
          </div>
        )}
      </div>

      {/* Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col items-center min-h-0">
        <h3
          className={clsx(
            'text-[13px] sm:text-base font-bold text-text-primary leading-tight transition-colors text-center w-full mb-2 line-clamp-2 min-h-[2.5rem] flex items-center justify-center drop-shadow-sm',
            theme.titleHover,
          )}
        >
          {title}
        </h3>

        {/* Tags Moved Up */}
        {bottomTags.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2 w-full overflow-hidden h-6">
            {bottomTags.slice(0, 2).map((tag, idx) => (
              <span
                key={idx}
                className={clsx(
                  'px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border whitespace-nowrap shadow-sm',
                  tagColors[idx % tagColors.length],
                )}
              >
                {tag.includes(':') ? tag.split(':')[1] : tag}
              </span>
            ))}
            {bottomTags.length > 2 && (
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border border-border-default text-text-muted bg-bg-elevated whitespace-nowrap shadow-sm">
                +{bottomTags.length - 2}
              </span>
            )}
          </div>
        )}

        {description && (
          <p className="text-[10px] sm:text-xs text-text-muted mt-1 line-clamp-2 leading-relaxed font-medium text-center w-full">
            {description}
          </p>
        )}

        {/* Fixed Action Buttons Footer */}
        {actionButtons && (
          <div
            className="mt-auto pt-3 border-t border-border-subtle w-full shrink-0"
            onClick={(e) => e.stopPropagation()}
          >
            {actionButtons}
          </div>
        )}
      </div>
    </div>
  );
};
