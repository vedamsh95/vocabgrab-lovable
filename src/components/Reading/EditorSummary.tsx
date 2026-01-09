import React, { useState, useEffect } from 'react';
import { Reorder } from 'framer-motion';
import { Check, Shuffle, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent } from '../../types/schema';

interface EditorSummaryProps {
    content: ReadingContent;
}

export const EditorSummary: React.FC<EditorSummaryProps> = ({ content }) => {
    // State now stores Objects {id, text} to handle duplicates and keys correctly
    const [items, setItems] = useState<{ id: string, text: string }[]>([]);
    const [originalOrderIds, setOriginalOrderIds] = useState<string[]>([]);
    const [isCorrect, setIsCorrect] = useState(false);
    const [hasValidated, setHasValidated] = useState(false);
    const { addXP } = useProgressStore();

    // Initialize: Extract key sentences
    useEffect(() => {
        if (!content.content || content.content.length === 0) return;

        // Strategy: Take up to 5 sentences from the content
        // Use 'sentence' (Target Language) instead of 'translation'
        const keySentences = content.content.slice(0, 5).map(s => ({
            id: s.id, // Use unique ID from segment
            text: s.sentence
        }));

        if (keySentences.length < 2) return;

        setOriginalOrderIds(keySentences.map(s => s.id));
        setItems(shuffleArray([...keySentences]));
        setIsCorrect(false);
        setHasValidated(false);
    }, [content]);

    // Shuffle helper that handles objects
    const shuffleArray = (array: { id: string, text: string }[]) => {
        const newArr = [...array];
        for (let i = newArr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
        }
        return newArr;
    };

    const handleCheck = () => {
        setHasValidated(true);
        const currentIds = items.map(i => i.id).join('|');
        const correctIds = originalOrderIds.join('|');

        if (currentIds === correctIds) {
            setIsCorrect(true);
            addXP(20); // +20 XP Bonus
        } else {
            setIsCorrect(false);
            // Inline feedback is handled by rendering logic now
        }
    };

    const handleReorder = (newOrder: { id: string, text: string }[]) => {
        setItems(newOrder);
        setHasValidated(false); // Reset validation feedback on interaction
        setIsCorrect(false);
    };

    if (items.length === 0) return null;

    return (
        <div className="bg-black/20 rounded-xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Shuffle size={20} className="text-purple-400" />
                    Editor's Logic
                </h3>
                <div className="flex gap-2">
                    <button
                        onClick={() => {
                            // Re-shuffle current items
                            setItems(shuffleArray([...items]));
                            setIsCorrect(false);
                            setHasValidated(false);
                        }}
                        className="p-2 hover:bg-white/10 rounded-lg text-slate-400"
                        title="Reshuffle"
                    >
                        <RefreshCw size={16} />
                    </button>
                    {isCorrect && <span className="text-emerald-400 font-bold flex items-center gap-1"><Check size={16} /> Correct!</span>}
                </div>
            </div>

            <p className="text-sm text-slate-400 mb-4">
                The narrative flow is broken. Drag and drop the sentences to restore the original <strong>Target Language</strong> order.
            </p>

            <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-2">
                {items.map((item, index) => {
                    // Determine status color
                    let statusClass = "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"; // Default
                    let statusIcon = null;

                    if (isCorrect) {
                        statusClass = "bg-emerald-500/20 border-emerald-500/30 text-emerald-100";
                        statusIcon = <Check size={14} className="text-emerald-400 shrink-0 mt-1" />;
                    } else if (hasValidated) {
                        const isSlotCorrect = item.id === originalOrderIds[index];
                        if (isSlotCorrect) {
                            statusClass = "bg-emerald-500/20 border-emerald-500/30 text-emerald-100";
                            statusIcon = <Check size={14} className="text-emerald-400 shrink-0 mt-1" />;
                        } else {
                            statusClass = "bg-red-500/10 border-red-500/20 text-red-200/80";
                        }
                    }

                    return (
                        <Reorder.Item key={item.id} value={item}>
                            <div className={clsx(
                                "p-3 rounded-lg border cursor-grab active:cursor-grabbing text-sm transition-colors",
                                statusClass
                            )}>
                                <div className="flex items-start gap-3">
                                    <div className="mt-1 text-white/20 font-mono text-xs select-none">::</div>
                                    <div className="leading-relaxed flex-1">{item.text}</div>
                                    {statusIcon}
                                </div>
                            </div>
                        </Reorder.Item>
                    );
                })}
            </Reorder.Group>

            {/* Assessment Message Area */}
            {hasValidated && !isCorrect && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-center animate-in fade-in slide-in-from-top-2">
                    <p className="text-sm text-red-300 font-medium">Some sentences are out of order. Keep trying!</p>
                </div>
            )}

            {isCorrect && (
                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-center animate-in fade-in slide-in-from-top-2">
                    <p className="text-sm text-emerald-300 font-bold">Successfully reconstructed the text!</p>
                </div>
            )}

            <button
                onClick={handleCheck}
                disabled={isCorrect}
                className={clsx(
                    "w-full mt-6 py-3 rounded-xl font-bold transition-all",
                    isCorrect
                        ? "bg-emerald-600/50 text-white/50 cursor-not-allowed" // Dimmed when done
                        : "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20"
                )}
            >
                {isCorrect ? "Logic Restored" : "Verify Order"}
            </button>
        </div>
    );
};
