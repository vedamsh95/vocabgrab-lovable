import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { AppButton } from '../Common/AppButton';
import { HEADER_ICON_BUTTON_CLASS } from './headerStyles';

interface HeaderBackButtonProps {
  to?: string;
  label?: string;
  className?: string;
}

export const HeaderBackButton: React.FC<HeaderBackButtonProps> = ({
  to,
  label = 'Go Back',
  className,
}) => {
  const navigate = useNavigate();
  const buttonClassName = className
    ? `${HEADER_ICON_BUTTON_CLASS} ${className}`
    : HEADER_ICON_BUTTON_CLASS;

  if (to) {
    return (
      <Link to={to} className={buttonClassName} title={label} aria-label={label}>
        <ArrowLeft size={18} />
      </Link>
    );
  }

  return (
    <AppButton
      onClick={() => navigate(-1)}
      className={buttonClassName}
      variant="unstyled"
      title={label}
      aria-label={label}
    >
      <ArrowLeft size={18} />
    </AppButton>
  );
};

export default HeaderBackButton;
