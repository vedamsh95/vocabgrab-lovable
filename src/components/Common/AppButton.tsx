import React from 'react';

export type AppButtonVariant = 'primary' | 'secondary' | 'ghost' | 'chip' | 'unstyled';

export interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AppButtonVariant;
  selected?: boolean;
}

const variantClasses: Record<AppButtonVariant, string> = {
  primary: 'btn-primary',
  secondary:
    "btn-secondary relative overflow-hidden text-left border-2 border-border-default bg-bg-surface text-text-muted transition-all hover:bg-gradient-to-br hover:from-primary/20 hover:to-emerald-500/10 hover:border-primary/50 hover:shadow-lg before:content-[''] before:absolute before:top-0 before:right-0 before:w-16 before:h-16 before:rounded-full before:blur-2xl before:bg-primary before:opacity-0 before:transition-opacity hover:before:opacity-20 [&>*]:relative [&>*]:z-10",
  ghost: 'text-text-muted hover:text-text-secondary transition-colors',
  chip: 'flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all text-xs font-bold whitespace-nowrap border bg-primary/10 text-primary border-primary/20 hover:bg-primary/15',
  unstyled: '',
};

export const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  ({ variant = 'secondary', selected, className, ...props }, ref) => {
    const dataSelected = (props as Record<string, unknown>)['data-selected'];
    const isSelected =
      selected !== undefined
        ? selected
        : props['aria-pressed'] === true ||
          dataSelected === true ||
          dataSelected === 'true' ||
          dataSelected === 'selected';

    const selectedClasses =
      variant === 'secondary' && isSelected
        ? 'bg-gradient-to-br from-primary/20 to-emerald-500/10 border-primary/50 text-primary shadow-lg before:opacity-20'
        : '';

    return (
      <button
        ref={ref}
        data-selected={isSelected ? 'true' : undefined}
        className={`${variantClasses[variant]} ${selectedClasses} ${className || ''}`.trim()}
        {...props}
      />
    );
  },
);

AppButton.displayName = 'AppButton';

export default AppButton;
