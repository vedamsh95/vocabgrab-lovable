
import React from 'react';

interface LogoProps {
    className?: string; // For the outer container
    iconClassName?: string; // For the icon container sizing/colors
    textClassName?: string; // For the text sizing/colors
    showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
    className = "flex items-center gap-2",
    iconClassName = "w-8 h-8",
    textClassName = "text-xl",
    showText = true
}) => {
    return (
        <div className={`font-sans tracking-tight cursor-pointer ${className}`}>
            {/* Custom "Magnet Grab" Icon */}
            <div className={`${iconClassName} bg-emerald-500 rounded-lg flex flex-col items-center justify-center shadow-lg shadow-emerald-500/30 text-white relative overflow-hidden group shrink-0`}>
                <div className="w-[15%] h-[15%] bg-white rounded-full absolute top-[15%] group-hover:translate-y-1 transition-transform duration-300"></div>
                <svg className="w-[60%] h-[60%] absolute bottom-[5%] group-hover:-translate-y-1 transition-transform duration-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4l8 8 8-8" />
                </svg>
            </div>

            {showText && (
                <div className={`flex items-center ${textClassName}`}>
                    <span className="font-extrabold text-ink-900">Vocab</span>
                    <span className="font-light text-emerald-600">Grab</span>
                </div>
            )}
        </div>
    );
};
