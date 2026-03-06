import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AppButton } from '../Common/AppButton';
import {
  HEADER_ACTIONS_CLASS,
  HEADER_CONTENT_WIDTH_CLASS,
  HEADER_DESKTOP_ROW_CLASS,
  HEADER_ICON_BUTTON_CLASS,
  HEADER_LEADING_CLASS,
  HEADER_META_CLASS,
  HEADER_TITLE_CLASS,
} from './headerStyles';

interface PageHeaderProps {
  leading?: React.ReactNode;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;

  // Legacy props kept for compatibility during migration.
  subtitle?: string | React.ReactNode;
  backUrl?: string;
  backLabel?: string;
  useBackHistory?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  leading,
  title,
  meta,
  actions,
  className,
  children,
  subtitle,
  backUrl,
  backLabel,
  useBackHistory = false,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (useBackHistory) {
      navigate(-1);
    }
  };

  const legacyBackControl =
    backUrl || useBackHistory ? (
      backUrl ? (
        <Link to={backUrl} className={HEADER_ICON_BUTTON_CLASS} title={backLabel || 'Go Back'}>
          <ArrowLeft size={18} />
        </Link>
      ) : (
        <AppButton
          onClick={handleBack}
          className={HEADER_ICON_BUTTON_CLASS}
          variant="unstyled"
          title={backLabel || 'Go Back'}
        >
          <ArrowLeft size={18} />
        </AppButton>
      )
    ) : null;

  const resolvedLeading = leading ?? legacyBackControl;
  const resolvedMeta = meta ?? subtitle;

  return (
    <header className={twMerge(clsx('hidden xl:block w-full', className))}>
      <div className={HEADER_CONTENT_WIDTH_CLASS}>
        {children ? (
          <div className="hidden xl:block py-3">{children}</div>
        ) : (
          <div className={HEADER_DESKTOP_ROW_CLASS}>
            <div className={HEADER_LEADING_CLASS}>{resolvedLeading}</div>

            <div className="min-w-0">
              {title ? <div className={HEADER_TITLE_CLASS}>{title}</div> : null}
              {resolvedMeta ? <div className={HEADER_META_CLASS}>{resolvedMeta}</div> : null}
            </div>

            <div className={HEADER_ACTIONS_CLASS}>{actions}</div>
          </div>
        )}
      </div>
    </header>
  );
};
