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
        <div className="bg-bg-elevated rounded-xl p-6 border border-border-default">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                    <Shuffle size={20} className="text-accent" />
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
                        className="p-2 hover:bg-bg-elevated-hover rounded-lg text-text-muted"
                        title="Reshuffle"
                    >
                        <RefreshCw size={16} />
                    </button>
                    {isCorrect && <span className="text-primary font-bold flex items-center gap-1"><Check size={16} /> Correct!</span>}
                </div>
            </div>

            <p className="text-sm text-text-muted mb-4">
                The narrative flow is broken. Drag and drop the sentences to restore the original <strong>Target Language</strong> order.
            </p>

            <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="space-y-2">
                {items.map((item, index) => {
                    // Determine status color
                    let statusClass = "bg-bg-elevated border-border-subtle text-text-secondary hover:bg-bg-elevated-hover"; // Default
                    let statusIcon = null;

                    if (isCorrect) {
                        statusClass = "bg-primary/20 border-primary/30 text-primary";
                        statusIcon = <Check size={14} className="text-primary shrink-0 mt-1" />;
                    } else if (hasValidated) {
                        const isSlotCorrect = item.id === originalOrderIds[index];
                        if (isSlotCorrect) {
                            statusClass = "bg-primary/20 border-primary/30 text-primary";
                            statusIcon = <Check size={14} className="text-primary shrink-0 mt-1" />;
                        } else {
                            statusClass = "bg-error/10 border-error/20 text-error";
                        }
                    }

                    return (
                        <Reorder.Item key={item.id} value={item}>
                            <div className={clsx(
                                "p-3 rounded-lg border cursor-grab active:cursor-grabbing text-sm transition-colors",
                                statusClass
                            )}>
                                <div className="flex items-start gap-3">
                                    <div className="mt-1 text-text-disabled font-mono text-xs select-none">::</div>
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
                <div className="mt-4 p-3 bg-error/10 border border-error/20 rounded-lg text-center animate-in fade-in slide-in-from-top-2">
                    <p className="text-sm text-error font-medium">Some sentences are out of order. Keep trying!</p>
                </div>
            )}

            {isCorrect && (
                <div className="mt-4 p-3 bg-primary/10 border border-primary/20 rounded-lg text-center animate-in fade-in slide-in-from-top-2">
                    <p className="text-sm text-primary font-bold">Successfully reconstructed the text!</p>
                </div>
            )}

            <button
                onClick={handleCheck}
                disabled={isCorrect}
                className={clsx(
                    "w-full mt-6 py-3 rounded-xl font-bold transition-all",
                    isCorrect
                        ? "bg-primary/50 text-text-disabled cursor-not-allowed" // Dimmed when done
                        : "bg-accent hover:bg-accent-hover text-white shadow-lg shadow-accent/20"
                )}
            >
                {isCorrect ? "Logic Restored" : "Verify Order"}
            </button>
        </div>
    );
};
