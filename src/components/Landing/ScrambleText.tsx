import React, { useEffect, useState, useRef } from 'react';

interface ScrambleTextProps {
    phrases: string[];
    className?: string;
}

const CHARS = '!<>-_\/[]{}—=+*^?#________ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export const ScrambleText: React.FC<ScrambleTextProps> = ({ phrases, className = '' }) => {
    const [displayText, setDisplayText] = useState(phrases[0]);
    const phraseIndexRef = useRef(0);
    const isAnimatingRef = useRef(false);

    useEffect(() => {
        let timeoutId: number;

        const animate = () => {
            if (isAnimatingRef.current) return;
            isAnimatingRef.current = true;

            const oldPhrase = phrases[phraseIndexRef.current];
            phraseIndexRef.current = (phraseIndexRef.current + 1) % phrases.length;
            const newPhrase = phrases[phraseIndexRef.current];

            const length = Math.max(oldPhrase.length, newPhrase.length);
            let frame = 0;
            const totalFrames = 40; // Total duration of the scramble

            const updateText = () => {
                let currentText = '';
                for (let i = 0; i < length; i++) {
                    // Determine if we should show the new character, a random character, or empty
                    const startResolvingFrame = (i / length) * (totalFrames * 0.5); // Stagger resolution

                    if (frame >= startResolvingFrame + 10) {
                        // Reached final character for this position
                        currentText += newPhrase[i] || '';
                    } else if (frame >= startResolvingFrame) {
                        // Currently scrambling this position
                        currentText += CHARS[Math.floor(Math.random() * CHARS.length)];
                    } else {
                        // Still showing old character (or scrambling it slightly)
                        currentText += Math.random() > 0.8 ? CHARS[Math.floor(Math.random() * CHARS.length)] : (oldPhrase[i] || '');
                    }
                }

                setDisplayText(currentText);

                if (frame < totalFrames) {
                    frame++;
                    timeoutId = window.setTimeout(updateText, 30);
                } else {
                    setDisplayText(newPhrase);
                    isAnimatingRef.current = false;
                    // Schedule next word after pause
                    timeoutId = window.setTimeout(animate, 3000);
                }
            };

            updateText();
        };

        // Initial start
        timeoutId = window.setTimeout(animate, 3000);

        return () => {
            window.clearTimeout(timeoutId);
        };
    }, [phrases]);

    return (
        <span className={`inline-block ${className}`}>
            {displayText}
        </span>
    );
};
