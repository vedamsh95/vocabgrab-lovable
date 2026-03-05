import React from 'react';

interface AppCardProps {
  children: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const cardSizeClasses: Record<NonNullable<AppCardProps['size']>, string> = {
  sm: 'rounded-xl',
  md: 'rounded-2xl',
  lg: 'rounded-3xl',
};

export const AppCard: React.FC<AppCardProps> = ({ children, className, size = 'md' }) => {
  return (
    <div
      className={`bg-bg-surface border border-border-default ${cardSizeClasses[size]} ${className || ''}`.trim()}
    >
      {children}
    </div>
  );
};

export default AppCard;
