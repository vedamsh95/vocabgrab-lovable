
import React from 'react';
import { Logo } from './Logo';

interface VocabGrabIconProps {
    className?: string;
    size?: number | string;
}

export const VocabGrabIcon: React.FC<VocabGrabIconProps> = ({ className }) => {
    // If size is provided, we might need to apply it as width/height style or class.
    // The Logo component uses tailwind classes for sizing. 
    // We'll return just the icon part of the Logo design. 
    // Since Logo component composes both icon and text, let's just use Logo with showText={false}

    // If specific size pixel value is passed, we might need a wrapper style.

    return (
        <div className={className}>
            <Logo showText={false} className="!gap-0" />
        </div>
    );
};
