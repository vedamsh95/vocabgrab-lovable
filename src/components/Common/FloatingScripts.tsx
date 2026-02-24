import React, { useEffect, useRef, useMemo } from 'react';

// Characters from various writing systems
const SCRIPT_CHARACTERS = [
  // Latin
  'A',
  'B',
  'C',
  'D',
  'E',
  'F',
  'G',
  'H',
  'I',
  'J',
  'K',
  'L',
  'M',
  // Japanese Hiragana
  'あ',
  'い',
  'う',
  'え',
  'お',
  'か',
  'き',
  'く',
  'け',
  'こ',
  // Japanese Katakana
  'ア',
  'イ',
  'ウ',
  'エ',
  'オ',
  // Chinese
  '你',
  '好',
  '学',
  '习',
  '语',
  '言',
  '世',
  '界',
  '朋',
  '友',
  // Korean
  '한',
  '글',
  '안',
  '녕',
  '하',
  '세',
  '요',
  // Arabic
  'ا',
  'ب',
  'ت',
  'ث',
  'ج',
  'ح',
  // Cyrillic
  'А',
  'Б',
  'В',
  'Г',
  'Д',
  'Е',
  'Ж',
  'З',
  // Greek
  'Α',
  'Β',
  'Γ',
  'Δ',
  'Ε',
  'Ζ',
  'Η',
  'Θ',
  // Hebrew
  'א',
  'ב',
  'ג',
  'ד',
  'ה',
  // Thai
  'ก',
  'ข',
  'ค',
  'ง',
  'จ',
  // Hindi/Devanagari
  'अ',
  'आ',
  'इ',
  'ई',
  'उ',
  'ऊ',
  // Spanish accents
  'Ñ',
  'É',
  'Á',
  'Í',
  'Ó',
  'Ú',
  // German
  'Ä',
  'Ö',
  'Ü',
  'ß',
  // French
  'É',
  'È',
  'Ê',
  'Ç',
  'À',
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

const FloatingScripts: React.FC<FloatingScriptsProps> = ({ className = '', density = 40 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const charactersRef = useRef<FloatingChar[]>([]);
  const dimensionsRef = useRef({ width: 0, height: 0 });
  const lastTimeRef = useRef<number>(0);

  // Pre-build a font string per unique size so we never do it in the hot path
  const fontCache = useRef<Map<number, string>>(new Map());
  const getFont = (size: number) => {
    if (!fontCache.current.has(size)) {
      fontCache.current.set(
        size,
        `${size}px "Noto Sans", "Noto Sans JP", "Noto Sans KR", "Noto Sans SC", "Noto Sans Arabic", sans-serif`,
      );
    }
    return fontCache.current.get(size)!;
  };

  // Initialize floating characters
  const initCharacters = useMemo(() => {
    return () => {
      const chars: FloatingChar[] = [];
      for (let i = 0; i < density; i++) {
        chars.push({
          char: SCRIPT_CHARACTERS[Math.floor(Math.random() * SCRIPT_CHARACTERS.length)],
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.round(14 + Math.random() * 24), // rounded → stable font cache keys
          opacity: 0.03 + Math.random() * 0.12,
          speed: 3 + Math.random() * 6, // % per second (frame-rate independent)
          drift: (Math.random() - 0.5) * 2, // % per second
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 15, // deg per second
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

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.scale(dpr, dpr);
      dimensionsRef.current = { width: w, height: h };
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    charactersRef.current = initCharacters();

    // Animation loop with delta time so speed is frame-rate independent
    const animate = (timestamp: number) => {
      const dt = lastTimeRef.current ? Math.min((timestamp - lastTimeRef.current) / 1000, 0.1) : 0;
      lastTimeRef.current = timestamp;

      const { width, height } = dimensionsRef.current;
      ctx.clearRect(0, 0, width, height);

      charactersRef.current.forEach((char) => {
        char.y -= char.speed * dt;
        char.x += char.drift * dt;
        char.rotation += char.rotationSpeed * dt;

        if (char.y < -5) {
          char.y = 105;
          char.x = Math.random() * 100;
          char.char = SCRIPT_CHARACTERS[Math.floor(Math.random() * SCRIPT_CHARACTERS.length)];
        }
        if (char.x < -5) char.x = 105;
        if (char.x > 105) char.x = -5;

        const x = (char.x / 100) * width;
        const y = (char.y / 100) * height;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((char.rotation * Math.PI) / 180);
        ctx.font = getFont(char.size);
        ctx.fillStyle = `rgba(255, 255, 255, ${char.opacity})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(char.char, 0, 0);
        ctx.restore();
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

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
