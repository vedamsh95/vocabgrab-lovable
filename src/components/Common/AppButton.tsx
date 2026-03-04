import React from 'react';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'unstyled';

export interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AppButtonVariant;
}

const variantClasses: Record<AppButtonVariant, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'text-text-muted hover:text-text-secondary transition-colors',
  unstyled: '',
};

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  ({ variant = 'secondary', className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`${variantClasses[variant]} ${className || ''}`.trim()}
        {...props}
      />
    );
  },
);

AppButton.displayName = 'AppButton';

export default AppButton;
