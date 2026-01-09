import React, { useState, useEffect } from 'react';
import { motion, Reorder } from 'framer-motion';
import { Check, Shuffle, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent } from '../../types/schema';

interface EditorSummaryProps {
    content: ReadingContent;
}

export const EditorSummary: React.FC<EditorSummaryProps> = ({ content }) => {
    const [items, setItems] = useState<string[]>([]);
    const [originalOrder, setOriginalOrder] = useState<string[]>([]);
    const [isCorrect, setIsCorrect] = useState(false);
    const { addXP } = useProgressStore();

    // Initialize: Extract key sentences
    useEffect(() => {
        if (!content.content || content.content.length === 0) return;

        // Strategy: Take up to 5 sentences from the content
        // Map to their translation for the summary ordering game
        const keySentences = content.content.slice(0, 5).map(s => s.translation);

        if (keySentences.length < 2) return;

        setOriginalOrder([...keySentences]);
        setItems(shuffleArray([...keySentences]));
        setIsCorrect(false);
    }, [content]);

    const shuffleArray = (array: string[]) => {
        const newArr = [...array];
        for (let i = newArr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
        }
        return newArr;
    };

    const handleCheck = () => {
        const currentString = items.join('|');
        const correctString = originalOrder.join('|');
        if (currentString === correctString) {
            setIsCorrect(true);
            addXP(20); // +20 XP Bonus
        } else {
            // Shake or error feedback could go here
            setIsCorrect(false);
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
                        onClick={() => { setItems(shuffleArray([...originalOrder])); setIsCorrect(false); }}
                        className="p-2 hover:bg-white/10 rounded-lg text-slate-400"
                    >
                        <RefreshCw size={16} />
                    </button>
                    {isCorrect && <span className="text-emerald-400 font-bold flex items-center gap-1"><Check size={16} /> Correct!</span>}
                </div>
            </div>

            <p className="text-sm text-slate-400 mb-4">
                The logic flow is broken. Drag and drop the summary points to restore the original narrative order.
            </p>

            <Reorder.Group axis="y" values={items} onReorder={setItems} className="space-y-2">
                {items.map((item) => (
                    <Reorder.Item key={item} value={item}>
                        <div className={clsx(
                            "p-3 rounded-lg border cursor-grab active:cursor-grabbing text-sm transition-colors",
                            isCorrect
                                ? "bg-emerald-500/20 border-emerald-500/30 text-emerald-100"
                                : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
                        )}>
                            <div className="flex items-start gap-3">
                                <div className="mt-1 text-white/20">::</div>
                                {item}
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
