import React, { useEffect, useState } from 'react';
import { FLOATING_WORDS } from './constants';

interface PositionedWord {
    id: number;
    text: string;
    style: string;
    left: string;
    top: string;
    animationDelay: string;
    animationClass: string;
}

export const FloatingLexicon: React.FC = () => {
    const [words, setWords] = useState<PositionedWord[]>([]);

    useEffect(() => {
        // Generate positions only on mount to avoid hydration mismatches
        // and layout thrashing during renders.
        const generatedWords = FLOATING_WORDS.map((word, index) => {
            // Create a pseudo-random distribution that looks organic
            const left = `${(index * 13) % 80 + 10}%`; // Distribute across width (10% to 90%)
            const top = `${(index * 17) % 80 + 10}%`;  // Distribute across height (10% to 90%)
            const delay = `${(index * 0.7) % 5}s`;

            const animations = ['animate-float-slow', 'animate-float-medium', 'animate-float-fast'];
            const animationClass = animations[index % animations.length];

            return {
                id: index,
                text: word.text,
                style: word.style,
                left,
                top,
                animationDelay: delay,
                animationClass
            };
        });

        setWords(generatedWords);
    }, []);

    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
            {words.map((word) => (
                <div
                    key={word.id}
                    className={`absolute ${word.animationClass} ${word.style} bg-gradient-to-r from-emerald-500 to-cyan-500 bg-clip-text text-transparent select-none`}
                    style={{
                        left: word.left,
                        top: word.top,
                        animationDelay: word.animationDelay,
                    }}
                >
                    {word.text}
                </div>
            ))}
            {/* Gradient overlay to fade edges seamlessly into Almond-50 */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#FDFBF7_80%)]"></div>
        </div>
    );
};
