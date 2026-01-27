import React, { useEffect, useRef, useMemo } from 'react';

// Characters from various writing systems
const SCRIPT_CHARACTERS = [
    // Latin
    'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
    // Japanese Hiragana
    'あ', 'い', 'う', 'え', 'お', 'か', 'き', 'く', 'け', 'こ',
    // Japanese Katakana  
    'ア', 'イ', 'ウ', 'エ', 'オ',
    // Chinese
    '你', '好', '学', '习', '语', '言', '世', '界', '朋', '友',
    // Korean
    '한', '글', '안', '녕', '하', '세', '요',
    // Arabic
    'ا', 'ب', 'ت', 'ث', 'ج', 'ح',
    // Cyrillic
    'А', 'Б', 'В', 'Г', 'Д', 'Е', 'Ж', 'З',
    // Greek
    'Α', 'Β', 'Γ', 'Δ', 'Ε', 'Ζ', 'Η', 'Θ',
    // Hebrew
    'א', 'ב', 'ג', 'ד', 'ה',
    // Thai
    'ก', 'ข', 'ค', 'ง', 'จ',
    // Hindi/Devanagari
    'अ', 'आ', 'इ', 'ई', 'उ', 'ऊ',
    // Spanish accents
    'Ñ', 'É', 'Á', 'Í', 'Ó', 'Ú',
    // German
    'Ä', 'Ö', 'Ü', 'ß',
    // French
    'É', 'È', 'Ê', 'Ç', 'À',
];

interface FloatingChar {
    char: string;
    x: number;
    y: number;
    size: number;
    opacity: number;
    speed: number;
    drift: number;
    rotation: number;
    rotationSpeed: number;
}

interface FloatingScriptsProps {
    className?: string;
    density?: number;
}

const FloatingScripts: React.FC<FloatingScriptsProps> = ({
    className = '',
    density = 40
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationRef = useRef<number>(0);
    const charactersRef = useRef<FloatingChar[]>([]);

    // Initialize floating characters
    const initCharacters = useMemo(() => {
        return () => {
            const chars: FloatingChar[] = [];
            for (let i = 0; i < density; i++) {
                chars.push({
                    char: SCRIPT_CHARACTERS[Math.floor(Math.random() * SCRIPT_CHARACTERS.length)],
                    x: Math.random() * 100, // percentage
                    y: Math.random() * 100,
                    size: 14 + Math.random() * 24, // 14-38px
                    opacity: 0.03 + Math.random() * 0.12, // 3-15% opacity
                    speed: 0.005 + Math.random() * 0.015, // very slow
                    drift: (Math.random() - 0.5) * 0.01, // horizontal drift
                    rotation: Math.random() * 360,
                    rotationSpeed: (Math.random() - 0.5) * 0.2,
                });
            }
            return chars;
        };
    }, [density]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resizeCanvas = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = canvas.offsetWidth * dpr;
            canvas.height = canvas.offsetHeight * dpr;
            ctx.scale(dpr, dpr);
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Initialize characters
        charactersRef.current = initCharacters();

        // Animation loop
        const animate = () => {
            if (!canvas || !ctx) return;

            const width = canvas.offsetWidth;
            const height = canvas.offsetHeight;

            // Clear canvas
            ctx.clearRect(0, 0, width, height);

            // Update and draw each character
            charactersRef.current.forEach((char) => {
                // Update position
                char.y -= char.speed;
                char.x += char.drift;
                char.rotation += char.rotationSpeed;

                // Reset when off screen
                if (char.y < -5) {
                    char.y = 105;
                    char.x = Math.random() * 100;
                    char.char = SCRIPT_CHARACTERS[Math.floor(Math.random() * SCRIPT_CHARACTERS.length)];
                }
                if (char.x < -5) char.x = 105;
                if (char.x > 105) char.x = -5;

                // Draw character
                const x = (char.x / 100) * width;
                const y = (char.y / 100) * height;

                ctx.save();
                ctx.translate(x, y);
                ctx.rotate((char.rotation * Math.PI) / 180);
                ctx.font = `${char.size}px "Noto Sans", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans Arabic", sans-serif`;
                ctx.fillStyle = `rgba(255, 255, 255, ${char.opacity})`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(char.char, 0, 0);
                ctx.restore();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            cancelAnimationFrame(animationRef.current);
        };
    }, [initCharacters]);

    return (
        <canvas
            ref={canvasRef}
            className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
            style={{ opacity: 0.8 }}
        />
    );
};

export default FloatingScripts;
