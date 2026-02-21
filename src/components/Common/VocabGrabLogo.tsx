
import React from 'react';
import { Logo } from './Logo';

interface VocabGrabLogoProps {
    className?: string;
    hideText?: boolean;
    type?: 'full' | 'icon'; // compatibility
    size?: number | string;
}

export const VocabGrabLogo: React.FC<VocabGrabLogoProps> = ({ className, hideText, type = 'full' }) => {
    // Logo component has defaults, but we can map size/type if needed.
    // For now, simple wrapping. type='icon' is same as hideText=true.
    const showText = !hideText && type !== 'icon';

    // Map size to iconClassName if strictly needed, otherwise let default style logic handle it or className
    // For now, simpler is better.
    return <Logo className={className} showText={showText} />;
};
