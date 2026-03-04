import React from 'react';

interface AppCardProps {
  children: React.ReactNode;
  className?: string;
}

export const AppCard: React.FC<AppCardProps> = ({ children, className }) => {
  return (
    <div
      className={`bg-bg-surface border border-border-default rounded-2xl ${className || ''}`.trim()}
    >
      {children}
    </div>
  );
};

export default AppCard;
