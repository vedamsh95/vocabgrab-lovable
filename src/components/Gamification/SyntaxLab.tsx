import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import { Code, Unlock, Lock, RefreshCw, CheckCircle, AlertTriangle, Info, Eye } from 'lucide-react';
import { clsx } from 'clsx';
import { useTTS } from '../../hooks/useTTS';
import { updateQuestProgress } from '../../lib/gamification';

interface Block {
    id: string; // Unique ID for keying (since tokens might duplicate)
    token: string;
    label: string;
    color: 'red' | 'blue' | 'green' | 'yellow' | 'emerald' | string;
    insight: string;
}

interface SyntaxLabProps {
    targetSentence: string;
    blocks: Omit<Block, 'id'>[]; // Incoming blocks might not have unique UI IDs yet
    translation: string;
    architectNote: string;
    targetLanguage: string;
    embedded?: boolean;
}

const SyntaxLab: React.FC<SyntaxLabProps> = ({ targetSentence, blocks, translation, architectNote, targetLanguage, embedded }) => {
    const { speak } = useTTS();
    const [status, setStatus] = useState<'IDLE' | 'ERROR' | 'SUCCESS'>('IDLE');

    // Enrich blocks with unique IDs for Framer Motion
    const initialPool = useMemo(() => {
        return blocks.map((b, i) => ({ ...b, id: `block-${i}-${b.token}` }));
    }, [blocks]);

    const [pool, setPool] = useState<Block[]>([]);
    const [slots, setSlots] = useState<(Block | null)[]>([]);
    const [hoveredSlotIndex, setHoveredSlotIndex] = useState<number | null>(null);

    useEffect(() => {
        resetGame();
    }, [targetSentence]);

    const resetGame = () => {
        // 1. Create slots (all empty initially)
        setSlots(new Array(initialPool.length).fill(null));

        // 2. Shuffle pool
        const shuffled = [...initialPool].sort(() => Math.random() - 0.5);
        setPool(shuffled);

        setStatus('IDLE');
    };

    const handleBlockClick = (block: Block, from: 'pool' | 'slot', index?: number) => {
        if (status === 'SUCCESS') return; // Locked when done

        if (from === 'pool') {
            // Move from Pool -> First Empty Slot
            const firstEmptyIndex = slots.findIndex(s => s === null);
            if (firstEmptyIndex === -1) return; // No room

            const newSlots = [...slots];
            newSlots[firstEmptyIndex] = block;
            setSlots(newSlots);

            setPool(prev => prev.filter(b => b.id !== block.id));

            // Check if full
            if (newSlots.every(s => s !== null)) {
                checkSolution(newSlots as Block[]);
            }
        } else {
            // Move from Slot -> Pool
            if (index === undefined) return;

            const newSlots = [...slots];
            newSlots[index] = null;
            setSlots(newSlots);

            setPool(prev => [...prev, block]);
            setStatus('IDLE'); // Clear error state on retry
        }
    };

    const checkSolution = (completedSlots: Block[]) => {
        const constructedSentence = completedSlots.map(b => b.token).join(' ');

        // Normalize for comparison (remove punctuation loose matches if needed, but strict is better for syntax)
        // We'll do a simple strict check for now, assuming tokens act as pieces of the puzzle
        // To be safe, we strip punctuation from the target if the tokens don't have it, 
        // but typically tokens should match the target parts.

        // Robustness: Compare against target sentence but allow minor spacing diffs
        const normalize = (s: string) => s.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "").replace(/\s{2,}/g, " ").trim().toLowerCase();

        // Also normalize the target since user tokens might not have punctuation
        const normalizedTarget = normalize(targetSentence);
        const normalizedConstructed = normalize(constructedSentence);

        const isMatch = normalizedConstructed === normalizedTarget;

        if (isMatch) {
            setStatus('SUCCESS');
            speak(targetSentence, targetLanguage);
            updateQuestProgress('syntax_lab', 1);
        } else {
            setStatus('ERROR');
            // Auto-reset error status after a shake? Or let user fix it.
            // Let's keep it red until they move a block.
        }
    };

    const revealSolution = () => {
        // Fill slots with correct blocks from initialPool (assumed correct order)
        setSlots([...initialPool]);
        setPool([]);
        setStatus('SUCCESS');
        updateQuestProgress('syntax_lab', 1); // Optional: Do we reward revealing? Maybe.
    };

    return (
        <div className="space-y-6">
            <LayoutGroup>
                {/* 1. The Result Area (Construction Site) */}
                <div className={clsx(
                    "relative rounded-3xl transition-colors duration-500",
                    embedded ? "p-4 border-none bg-transparent" : "p-6", // Compact mode
                    !embedded && status === 'SUCCESS' ? "bg-success/10 border border-success/30" :
                        !embedded && status === 'ERROR' ? "bg-error/10 border border-error/30" :
                            !embedded && "bg-bg-surface border border-border-subtle"
                )}>
                    {/* Header */}
                    <div className="flex justify-between items-center mb-6">
                        <div className="flex items-center gap-2">
                            <h3 className="text-text-primary font-bold flex items-center gap-2">
                                <Code size={18} className={status === 'SUCCESS' ? "text-success" : "text-text-muted"} />
                                {status === 'SUCCESS' ? "ARCHITECTURE VERIFIED" : "CONSTRUCTION SITE"}
                            </h3>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={revealSolution}
                                className="p-2 hover:bg-bg-elevated rounded-full text-text-muted hover:text-info transition-colors"
                                title="Reveal Blueprint"
                            >
                                <Eye size={16} />
                            </button>
                            <button
                                onClick={resetGame}
                                className="p-2 hover:bg-bg-elevated rounded-full text-text-muted transition-colors"
                            >
                                <RefreshCw size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Main Workspace Grid: Slots + Hint Console */}
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_200px] gap-6 items-start">
                        {/* Slots Container */}
                        <div className="flex flex-wrap gap-2 min-h-[60px] justify-center items-center content-center h-full">
                            {slots.map((slot, i) => (
                                <div
                                    key={`slot-${i}`}
                                    onMouseEnter={() => setHoveredSlotIndex(i)}
                                    onMouseLeave={() => setHoveredSlotIndex(null)}
                                    className={clsx(
                                        "relative min-h-[40px] h-auto min-w-[60px] w-auto max-w-full rounded-lg border-2 border-dashed flex items-center justify-center transition-colors cursor-help p-1",
                                        status === 'ERROR' ? "border-error/30 bg-error/5 animate-pulse" :
                                            status === 'SUCCESS' ? "border-success/20 bg-success/5" :
                                                "border-border-subtle bg-bg-elevated",
                                        hoveredSlotIndex === i && status !== 'SUCCESS' && "border-info/50 bg-info/10"
                                    )}
                                >
                                    {/* Minimal Placeholder (Just Number or Icon) */}
                                    {!slot && (
                                        <span className="text-[9px] font-mono text-text-disabled select-none">
                                            {i + 1}
                                        </span>
                                    )}

                                    {/* Animate Presence for the Block */}
                                    <AnimatePresence mode="popLayout">
                                        {slot && (
                                            <motion.button
                                                layoutId={slot.id}
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.8 }}
                                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                                onClick={() => handleBlockClick(slot, 'slot', i)}
                                                className={clsx(
                                                    "min-h-[32px] h-full w-full rounded-md px-3 py-1 font-bold text-sm shadow-sm flex items-center justify-center gap-1 relative z-10 whitespace-normal text-center leading-tight",
                                                    status === 'SUCCESS'
                                                        ? "bg-success text-black cursor-default"
                                                        : "bg-bg-elevated text-text-primary hover:bg-bg-elevated-hover"
                                                )}
                                            >
                                                {slot.token}
                                            </motion.button>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>

                        {/* Hint Console (Side Legend) */}
                        <div className="hidden md:block bg-bg-surface rounded-xl p-4 border border-border-subtle h-full min-h-[100px] flex flex-col justify-center">
                            <div className="text-[10px] text-text-muted font-mono uppercase tracking-wider mb-2 flex items-center gap-2">
                                <Info size={10} /> Architect's Guide
                            </div>

                            <AnimatePresence mode="wait">
                                {hoveredSlotIndex !== null && initialPool[hoveredSlotIndex] ? (
                                    <motion.div
                                        key="hint"
                                        initial={{ opacity: 0, x: -5 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 5 }}
                                        className="text-xs text-info leading-relaxed font-medium"
                                    >
                                        <span className="text-text-muted mr-2">SLOT {hoveredSlotIndex + 1}:</span>
                                        {initialPool[hoveredSlotIndex].label}
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="empty"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="text-[10px] text-text-muted italic leading-relaxed"
                                    >
                                        Hover over a construction slot to reveal its architectural specifications.
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Status Feedback */}
                    <div className="h-8 mt-4 flex justify-center items-center">
                        <AnimatePresence mode="wait">
                            {status === 'ERROR' && (
                                <motion.div
                                    key="err"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="text-error text-xs font-mono flex items-center gap-2"
                                >
                                    <AlertTriangle size={12} />
                                    SYNTAX ERROR: STRUCTURAL INTEGRITY COMPROMISED
                                </motion.div>
                            )}
                            {status === 'SUCCESS' && (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, y: 5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="text-success text-xs font-mono flex items-center gap-2"
                                >
                                    <CheckCircle size={12} />
                                    SYSTEM ONLINE: SYNTAX VERIFIED
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* 2. The Part Pool (Chaos) */}
                <div className="min-h-[100px] p-4 bg-bg-surface rounded-2xl border border-border-subtle flex flex-wrap gap-3 justify-center">
                    <AnimatePresence mode="popLayout">
                        {pool.map((block) => (
                            <motion.button
                                layoutId={block.id}
                                key={block.id}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                                onClick={() => handleBlockClick(block, 'pool')}
                                className="h-12 px-4 bg-bg-elevated border border-border-subtle rounded-xl text-text-secondary font-medium hover:bg-bg-elevated-hover hover:text-text-primary transition-colors"
                            >
                                {block.token}
                            </motion.button>
                        ))}
                    </AnimatePresence>
                    {pool.length === 0 && status !== 'SUCCESS' && (
                        <div className="text-text-muted text-xs font-mono italic p-2">
                            NO PARTS REMAINING
                        </div>
                    )}
                </div>
            </LayoutGroup>

            {/* 3. The Reveal (The Reward) */}
            <motion.div
                animate={{
                    height: status === 'SUCCESS' ? 'auto' : 0,
                    opacity: status === 'SUCCESS' ? 1 : 0
                }}
                initial={false}
                className="overflow-hidden"
            >
                <div className="bg-info/10 border border-info/20 rounded-2xl p-6 mt-4 relative overflow-hidden group">
                    {/* Decorative Lock Icon */}
                    <div className="absolute top-4 right-4 text-info/20">
                        <Unlock size={48} />
                    </div>

                    <div className="flex gap-4 relative z-10">
                        <div className="mt-1 text-info shrink-0">
                            <Code size={20} />
                        </div>
                        <div>
                            <h4 className="text-info font-bold uppercase text-xs tracking-wider mb-2">Architect's Blueprint Unlocked</h4>
                            <p className="text-text-secondary leading-relaxed text-sm">
                                {architectNote}
                            </p>
                            <div className="mt-4 pt-4 border-t border-info/20">
                                <p className="text-xl font-serif text-text-primary italic">"{translation}"</p>
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Locked State Teaser */}
            {status !== 'SUCCESS' && (
                <div className="bg-bg-elevated border border-border-subtle rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-3 opacity-50 grayscale select-none">
                    <Lock size={24} className="text-text-muted" />
                    <p className="text-xs text-text-muted font-mono uppercase">
                        Blueprint Encrypted. Build sentence to decrypt.
                    </p>
                </div>
            )}
        </div>
    );
};

export default SyntaxLab;
