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
        const currentIds = items.map(i => i.id).join('|');
        const correctIds = originalOrderIds.join('|');

        if (currentIds === correctIds) {
            setIsCorrect(true);
            addXP(20); // +20 XP Bonus
        } else {
            // Shake or error feedback could go here
            setIsCorrect(false);
            // Optional: visual feedback for wrong attempt
            alert("Order incorrect. Try again!");
        }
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

            <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-2">
                {items.map((item) => (
                    <Reorder.Item key={item.id} value={item}>
                        <div className={clsx(
                            "p-3 rounded-lg border cursor-grab active:cursor-grabbing text-sm transition-colors",
                            isCorrect
                                ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-100"
                                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                        )}>
                            <div className="flex items-start gap-3">
                                <div className="mt-1 text-white/20 font-mono text-xs">::</div>
                                <div className="leading-relaxed">{item.text}</div>
                            </div>
                        </div>
                    </Reorder.Item>
                ))}
            </Reorder.Group>

            <button
                onClick={handleCheck}
                disabled={isCorrect}
                className={clsx(
                    "w-full mt-6 py-3 rounded-xl font-bold transition-all",
                    isCorrect
                        ? "bg-emerald-500 text-white cursor-default"
                        : "bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/20"
                )}
            >
                {isCorrect ? "Logic Restored" : "Verify Order"}
            </button>
        </div>
    );
};
