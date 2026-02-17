import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { clsx } from 'clsx';
import { ArrowRight } from 'lucide-react';
import { useProgressStore } from '../../store/useProgressStore';
import { getRandomElement, shuffleArray, generateUUID } from '../../utils/secureRandom';

import type { VocabItem } from '../../types/schema';
import { NativeTranslation } from '../../lib/native/translation';
import { Languages } from 'lucide-react';

interface SentenceBuilderGameProps {
    vocabulary: VocabItem[];
}

interface WordObj {
    id: string;
    text: string;
}

const SentenceBuilderGame: React.FC<SentenceBuilderGameProps> = ({ vocabulary }) => {
    const [currentSentence, setCurrentSentence] = useState<VocabItem | null>(null);
    const [availableWords, setAvailableWords] = useState<WordObj[]>([]);
    const [builtSentence, setBuiltSentence] = useState<WordObj[]>([]);
    const [status, setStatus] = useState<'playing' | 'correct' | 'incorrect'>('playing');

    const [showAnswer, setShowAnswer] = useState(false);
    const [translatedHint, setTranslatedHint] = useState<string | null>(null);
    const addXP = useProgressStore(state => state.addXP);

    const loadNewSentence = () => {
        const candidates = vocabulary.filter(v => v.exampleSentence && v.exampleSentence.length > 10);
        if (candidates.length === 0) return;

        const randomItem = getRandomElement(candidates);
        if (!randomItem) return;

        setCurrentSentence(randomItem);
        setShowAnswer(false);
        setTranslatedHint(null);

        const rawWords = randomItem.exampleSentence!
            .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "")
            .split(/\s+/)
            .filter((w: string) => w.length > 0);

        // Create unique objects for each word instance
        const wordObjects: WordObj[] = rawWords.map((w, i) => ({
            id: `word-${i}-${generateUUID()}`,
            text: w
        }));

        setAvailableWords(shuffleArray(wordObjects));
        setBuiltSentence([]);
        setStatus('playing');
    };

    useEffect(() => {
        loadNewSentence();
    }, [vocabulary]);

    const handleWordClick = (wordObj: WordObj, index: number, from: 'pool' | 'built') => {
        if (status === 'correct') return;

        if (from === 'pool') {
            const newPool = [...availableWords];
            newPool.splice(index, 1);
            setAvailableWords(newPool);
            setBuiltSentence([...builtSentence, wordObj]);
        } else {
            const newBuilt = [...builtSentence];
            newBuilt.splice(index, 1);
            setBuiltSentence(newBuilt);
            setAvailableWords([...availableWords, wordObj]);
        }
        setStatus('playing');
    };

    const checkAnswer = () => {
        if (!currentSentence) return;

        const target = currentSentence.exampleSentence!
            .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "")
            .toLowerCase()
            .split(/\s+/)
            .join(' ');

        const attempt = builtSentence.map(w => w.text).join(' ').toLowerCase();

        if (attempt === target) {
            setStatus('correct');
            addXP(20);
        } else {
            setStatus('incorrect');
        }
    };

    const revealAnswer = () => {
        setShowAnswer(true);
        setStatus('incorrect');

    };

    const handleTranslateHelp = async () => {
        if (!currentSentence?.exampleSentence) return;
        setTranslatedHint("Translating...");
        // Assuming target is user's native language, let's guess 'es' or 'fr' or just 'en' if learning something else.
        // For now hardcode 'en' or use a store setting if available. 
        // Ideally we check user profile. defaulting to 'en'.
        const result = await NativeTranslation.translate(currentSentence.exampleSentence, 'en');
        if (result) setTranslatedHint(result);
        else setTranslatedHint("Translation unavailable");
    };

    if (!currentSentence) {
        return (
            <div className="text-center p-10">
                <p className="text-text-muted">No example sentences found in this set.</p>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-bg-surface border border-border-default rounded-2xl p-8 mb-8 text-center">
                <h3 className="text-text-muted text-sm uppercase tracking-wider mb-4">Build the Sentence</h3>
                <p className="text-2xl font-bold text-text-primary mb-2">
                    Using: <span className="text-primary">"{currentSentence.word}"</span>
                </p>
                {/* Native Hint (if available via props) or Cloud Translated */}
                {translatedHint ? (
                    <p className="text-emerald-400 text-sm mb-4 font-medium animate-pulse">{translatedHint}</p>
                ) : (
                    <p className="text-text-muted text-sm mb-4">({currentSentence.translation})</p>
                )}

                <div className="h-1 w-20 bg-primary/30 mx-auto rounded-full my-4" />

                {/* Answer Area */}
                <div className="min-h-[80px] bg-bg-elevated rounded-xl p-4 flex flex-wrap gap-2 justify-center items-center border-2 border-dashed border-border-default transition-colors duration-300"
                    style={{ borderColor: status === 'correct' ? 'var(--color-status-success)' : status === 'incorrect' ? 'var(--color-status-error)' : '' }}
                >
                    {builtSentence.length === 0 && (
                        <span className="text-text-disabled text-sm">Tap words to build the sentence</span>
                    )}
                    {builtSentence.map((wordObj, i) => (
                        <motion.button
                            layoutId={wordObj.id}
                            key={wordObj.id}
                            onClick={() => handleWordClick(wordObj, i, 'built')}
                            className="px-3 py-1.5 bg-white text-slate-900 rounded-lg font-medium shadow-lg hover:bg-slate-200"
                        >
                            {wordObj.text}
                        </motion.button>
                    ))}
                </div>

                {/* Feedback / Revealed Answer */}
                {(status === 'incorrect' || showAnswer) && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl"
                    >
                        {showAnswer ? (
                            <div>
                                <p className="text-text-muted text-xs uppercase mb-1">Correct Sentence</p>
                                <p className="text-text-primary font-medium">{currentSentence.exampleSentence}</p>
                            </div>
                        ) : (
                            <p className="text-red-400 text-sm">Incorrect order. Try again!</p>
                        )}
                    </motion.div>
                )}
            </div>

            {/* Word Pool */}
            <div className="flex flex-wrap gap-3 justify-center mb-8">
                {availableWords.map((wordObj, i) => (
                    <motion.button
                        layoutId={wordObj.id}
                        key={wordObj.id}
                        onClick={() => handleWordClick(wordObj, i, 'pool')}
                        className="px-3 py-1.5 bg-bg-elevated text-text-primary rounded-lg font-medium hover:bg-bg-surface border border-border-default"
                    >
                        {wordObj.text}
                    </motion.button>
                ))}
            </div>

            {/* Controls */}
            <div className="flex justify-center gap-4">
                {status === 'correct' ? (
                    <button
                        onClick={loadNewSentence}
                        className="btn-primary px-8 py-3 flex items-center gap-2"
                    >
                        Next Sentence <ArrowRight size={20} />
                    </button>
                ) : (
                    <div className="flex gap-3">
                        <button
                            onClick={revealAnswer}
                            className="px-6 py-3 rounded-xl bg-bg-elevated hover:bg-bg-surface text-text-secondary font-medium transition-colors border border-border-default"
                        >
                            Reveal Answer
                        </button>
                        <button
                            onClick={checkAnswer}
                            disabled={builtSentence.length === 0}
                            className={clsx(
                                "btn-primary px-8 py-3 flex items-center gap-2",
                                status === 'incorrect' && "bg-red-500 hover:bg-red-600"
                            )}
                        >
                            Check Answer
                        </button>
                    </div>
                )}
            </div>

            {/* Helper Actions */}
            <div className="flex justify-center mt-6">
                <button
                    onClick={handleTranslateHelp}
                    className="text-xs text-text-muted hover:text-primary flex items-center gap-1 transition-colors"
                >
                    <Languages size={14} /> Translate Sentence
                </button>
            </div>
        </div >
    );
};

export default SentenceBuilderGame;
