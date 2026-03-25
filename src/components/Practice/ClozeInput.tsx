import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';

interface ClozeInputProps {
  answer: string;
  hint?: string; // New
  onComplete: (isCorrect: boolean) => void;
  size?: 'sm' | 'md';
}

const ClozeInput: React.FC<ClozeInputProps> = ({ answer, hint, onComplete, size = 'md' }) => {
  const [value, setValue] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [showHint, setShowHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(60);

  // Auto-resize input based on content
  useEffect(() => {
    if (spanRef.current) {
      const minWidth = size === 'sm' ? 120 : 60;
      const maxWidth = size === 'sm' ? 220 : 420;
      const horizontalPadding = size === 'sm' ? 16 : 20;
      const computed = Math.max(minWidth, spanRef.current.offsetWidth + horizontalPadding);
      setWidth(Math.min(maxWidth, computed));
    }
  }, [value, size]);

  const checkAnswer = () => {
    if (status !== 'idle' || !value.trim()) return;

    // Normalize for lenient comparison: lowercase + remove punctuation + trim
    const normalize = (text: string) =>
      text
        .toLowerCase()
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

    // Strip parenthetical metadata (e.g., "aus sehen (accusative)") -> "aus sehen"
    const cleanAnswer = answer.replace(/\s*\(.*?\)/g, '').trim();

    const isCorrect = normalize(value) === normalize(cleanAnswer);

    setStatus(isCorrect ? 'correct' : 'incorrect');
    onComplete(isCorrect);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      checkAnswer();
      inputRef.current?.blur();
    }
  };

  const handleReset = () => {
    setValue('');
    setStatus('idle');
    inputRef.current?.focus();
  };

  return (
    <div
      className={clsx(
        size === 'sm'
          ? 'flex items-center gap-2 relative w-full min-w-0'
          : 'inline-flex items-center gap-2 relative mx-1 align-baseline',
      )}
    >
      {/* Hidden span to measure width */}
      <span
        ref={spanRef}
        className={clsx(
          'absolute opacity-0 pointer-events-none whitespace-pre font-medium',
          size === 'sm' ? 'text-sm' : 'text-lg',
        )}
      >
        {value || answer}
      </span>

      <div className="relative min-w-0">
        <motion.div
          animate={status === 'incorrect' ? { x: [-5, 5, -5, 5, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={checkAnswer}
            disabled={status !== 'idle'}
            style={{ width: `${width}px` }}
            className={clsx(
              'bg-transparent border-b-2 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 text-center font-medium transition-all duration-300',
              size === 'sm' ? 'text-sm' : 'text-lg',
              status === 'idle' && 'border-border-default text-text-primary focus:border-primary',
              status === 'correct' && 'border-success text-success font-bold',
              status === 'incorrect' && 'border-error text-error',
            )}
            autoComplete="off"
          />
        </motion.div>
      </div>

      {/* Hint Button */}
      {hint && status === 'idle' && (
        <button
          onClick={() => setShowHint(!showHint)}
          className={clsx(
            'p-1.5 rounded-lg transition-all',
            showHint
              ? 'bg-amber-500/20 text-amber-500'
              : 'text-text-disabled hover:text-amber-500 hover:bg-amber-500/10',
          )}
          title="Need a hint?"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
            <path d="M9 18h6" />
            <path d="M10 22h4" />
          </svg>
        </button>
      )}

      {/* Show Hint if toggled */}
      <AnimatePresence>
        {showHint && status === 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className="absolute left-0 -top-8 z-10 px-3 py-1 bg-bg-elevated border border-amber-500/30 rounded-lg shadow-xl"
          >
            <p className="text-[11px] font-bold text-amber-500 whitespace-nowrap">💡 {hint}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Feedback & Controls */}
      <AnimatePresence>
        {status !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-2 min-w-0 flex-wrap"
          >
            {status === 'incorrect' && (
              <span className="text-sm text-primary font-medium bg-primary-muted px-2 py-0.5 rounded break-all">
                {answer}
              </span>
            )}

            <button
              onClick={handleReset}
              className="p-1 rounded-full hover:bg-white/10 text-text-muted hover:text-text-primary transition-colors"
              title="Try Again"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12" />
                <path d="M3 3v9h9" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClozeInput;
