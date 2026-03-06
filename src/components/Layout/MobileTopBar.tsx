import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  HEADER_ACTIONS_CLASS,
  HEADER_LEADING_CLASS,
  HEADER_META_CLASS,
  HEADER_MOBILE_ROW_CLASS,
  HEADER_TITLE_CLASS,
} from './headerStyles';

interface MobileTopBarProps {
  leading?: React.ReactNode;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;

  // Legacy alias for left-aligned content during migration.
  children?: React.ReactNode;
}

export const MobileTopBar: React.FC<MobileTopBarProps> = ({
  leading,
  title,
  meta,
  actions,
  className,
  children,
}) => {
  const resolvedLeading = leading ?? children;

  return (
    <div className={twMerge(clsx(HEADER_MOBILE_ROW_CLASS, 'px-4', className))}>
      <div className={HEADER_LEADING_CLASS}>
        {resolvedLeading ? (
          <div className="shrink-0 flex items-center gap-2">{resolvedLeading}</div>
        ) : null}
        <div className="min-w-0">
          {title ? <div className={HEADER_TITLE_CLASS}>{title}</div> : null}
          {meta ? <div className={HEADER_META_CLASS}>{meta}</div> : null}
        </div>
      </div>
      <div className={HEADER_ACTIONS_CLASS}>{actions}</div>
    </div>
  );
};
