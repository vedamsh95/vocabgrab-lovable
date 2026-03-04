import React from 'react';

interface AppSectionProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
}

export const AppSection: React.FC<AppSectionProps> = ({
  title,
  subtitle,
  actions,
  children,
  className,
  contentClassName,
}) => {
  return (
    <section className={className}>
      {(title || subtitle || actions) && (
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            {title ? <h2 className="text-xl font-bold text-text-primary">{title}</h2> : null}
            {subtitle ? <p className="text-sm text-text-muted mt-1">{subtitle}</p> : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </section>
  );
};

export default AppSection;
