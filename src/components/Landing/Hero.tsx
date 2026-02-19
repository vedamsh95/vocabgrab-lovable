import React, { useState, useEffect } from 'react';
import { FloatingLexicon } from './FloatingLexicon';
import { ScrambleText } from './ScrambleText';
import { TARGET_PHRASES } from './constants';

// Inline component for the rotating words
const RotatingText = ({ className = "" }: { className?: string }) => {
    const words = ["terms.", "pace.", "schedule.", "rhythm."];
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => (prev + 1) % words.length);
        }, 3000); // Rotate every 3 seconds
        return () => clearInterval(interval);
    }, [words.length]);

    return (
        <span className={`inline-grid text-left text-emerald-500 font-bold ${className}`}>
            {words.map((word, i) => (
                <span
                    key={word}
                    className={`col-start-1 row-start-1 transition-all duration-700 ease-[cubic-bezier(0.645,0.045,0.355,1)] ${className}`}
                    style={{
                        opacity: i === index ? 1 : 0,
                        transform: i === index
                            ? 'translateY(0)'
                            : (i < index || (index === 0 && i === words.length - 1))
                                ? 'translateY(-1rem)'
                                : 'translateY(1rem)',
                        pointerEvents: i === index ? 'auto' : 'none'
                    }}
                >
                    {word}
                </span>
            ))}
        </span>
    );
};

export const Hero: React.FC = () => {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-almond-50 pt-20">
            <FloatingLexicon />

            {/* Subtle background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="relative z-10 container mx-auto px-6 text-center flex flex-col items-center">
                {/* Top Label */}
                <div className="mb-6 inline-flex items-center space-x-2 bg-white border border-almond-200 px-4 py-1.5 rounded-full shadow-sm animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="font-sans text-xs font-bold text-ink-700 uppercase tracking-widest">
                        The new way to fluency
                    </span>
                </div>

                {/* Welcoming Kinetic Typography */}
                {/* Welcoming Kinetic Typography */}
                {/* Welcoming Kinetic Typography */}
                <h1 className="font-display font-bold leading-none tracking-normal mb-8 animate-fade-in-up text-ink-900" style={{ animationDelay: '0.4s' }}>
                    <ScrambleText
                        phrases={TARGET_PHRASES}
                        className="text-emerald-500 block min-w-[8ch] text-[64px] md:text-[96px]"
                    />
                </h1>

                {/* Value Proposition with Rotating Animation - Decoupled sizing */}
                {/* Value Proposition with Rotating Animation - Decoupled sizing */}
                <h2 className="font-display text-ink-800 leading-tight mb-8 animate-fade-in-up text-3xl md:text-[60px] tracking-wide" style={{ animationDelay: '0.5s' }}>
                    Master any language on your own <RotatingText className="!text-[32px] md:!text-[60px]" />
                </h2>

                <p className="font-sans text-ink-500 max-w-xl mx-auto text-lg md:text-xl font-medium mb-10 animate-fade-in-up" style={{ animationDelay: '0.6s' }}>
                    Ditch the rigid textbooks. Immerse yourself in a living, breathing language engine that adapts perfectly to your daily life.
                </p>

                {/* Call to Action - Highly Convertible */}
                <div className="flex flex-col items-center space-y-4 animate-fade-in-up" style={{ animationDelay: '0.8s' }}>
                    <a href="/login" className="bg-emerald-500 hover:bg-emerald-600 text-white text-lg font-bold font-sans px-10 py-5 rounded-full animate-breathe flex items-center gap-3 transition-colors">
                        Start Learning for Free
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </a>


                </div>
            </div>
        </section>
    );
};
