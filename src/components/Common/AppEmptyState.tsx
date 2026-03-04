import React from 'react';
import { Layout } from 'lucide-react';

interface AppEmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ComponentType<any>;
  actions?: React.ReactNode;
  className?: string;
}

export const AppEmptyState: React.FC<AppEmptyStateProps> = ({
  title = 'Nothing here yet...',
  message,
  icon: Icon = Layout,
  actions,
  className,
}) => {
  return (
    <div
      className={`h-full w-full flex flex-col items-center justify-center p-8 text-center ${className || ''}`.trim()}
    >
      <div className="max-w-md w-full bg-bg-base/50 border border-border-default rounded-3xl p-8 backdrop-blur-xl flex flex-col items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted mb-2">
          <Icon size={40} />
        </div>

        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-text-primary">{title}</h3>
          {message ? <p className="text-text-muted">{message}</p> : null}
        </div>

        {actions ? <div className="flex flex-col w-full gap-3 mt-4">{actions}</div> : null}
      </div>
    </div>
  );
};

export default AppEmptyState;
