import React from 'react';

interface HoverTranslateCardProps {
    foreignText: string;
    foreignLang: string;
    nativeText: string;
    description: string;
    fontClass?: string;
}

export const HoverTranslateCard: React.FC<HoverTranslateCardProps> = ({
    foreignText,
    foreignLang,
    nativeText,
    description,
    fontClass = 'font-display'
}) => {
    return (
        <div className="group relative overflow-hidden bg-ink-800 border border-parchment-100/10 p-8 md:p-12 rounded-none aspect-square flex flex-col justify-center cursor-pointer hover:border-gold/50 transition-colors duration-500">

            {/* Front: Foreign Language (fades out on hover) */}
            <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-center transition-all duration-700 group-hover:opacity-0 group-hover:scale-105 group-hover:-translate-y-4">
                <h3 className={`${fontClass} text-5xl md:text-7xl text-parchment-100 mb-4 tracking-tight`}>
                    {foreignText}
                </h3>
                <div className="flex items-center space-x-3 mt-auto">
                    <div className="w-8 h-[1px] bg-clay"></div>
                    <p className="font-sans text-xs uppercase tracking-widest text-parchment-100/50">
                        {foreignLang}
                    </p>
                </div>
            </div>

            {/* Back: Native Language (fades in on hover) */}
            <div className="relative opacity-0 flex flex-col justify-center transition-all duration-700 group-hover:opacity-100 translate-y-4 group-hover:translate-y-0 h-full">
                <h3 className="font-display text-4xl md:text-5xl text-gold mb-6 leading-tight">
                    {nativeText}
                </h3>
                <p className="font-sans text-parchment-200/80 leading-relaxed font-light text-sm md:text-base">
                    {description}
                </p>
                <div className="mt-auto flex items-center space-x-2 text-clay pt-8">
                    <span className="font-sans text-xs uppercase tracking-widest font-semibold">Understood</span>
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            </div>

            {/* Subtle corner accent */}
            <div className="absolute top-0 right-0 w-16 h-16 border-t border-r border-transparent group-hover:border-gold/30 transition-colors duration-700 m-4"></div>
        </div>
    );
};
