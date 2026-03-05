import React from 'react';

interface AppSectionProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sectionTitleClasses: Record<NonNullable<AppSectionProps['size']>, string> = {
  sm: 'text-lg',
  md: 'text-xl',
  lg: 'text-2xl',
};

const sectionSubtitleClasses: Record<NonNullable<AppSectionProps['size']>, string> = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
};

const sectionSpacingClasses: Record<NonNullable<AppSectionProps['size']>, string> = {
  sm: 'mb-3 gap-3',
  md: 'mb-4 gap-4',
  lg: 'mb-5 gap-5',
};

export const AppSection: React.FC<AppSectionProps> = ({
  title,
  subtitle,
  actions,
  children,
  className,
  contentClassName,
  size = 'md',
}) => {
  return (
    <section className={className}>
      {(title || subtitle || actions) && (
        <div className={`flex items-start justify-between ${sectionSpacingClasses[size]}`}>
          <div>
            {title ? (
              <h2 className={`${sectionTitleClasses[size]} font-bold text-text-primary`}>
                {title}
              </h2>
            ) : null}
            {subtitle ? (
              <p className={`${sectionSubtitleClasses[size]} text-text-muted mt-1`}>{subtitle}</p>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </section>
  );
};

export default AppSection;
