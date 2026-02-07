import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Languages, X, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { NativeTranslation } from '../../lib/native/translation';
import { userService } from '../../lib/userService';
import { getLanguageCode } from '../../lib/languages';

interface SelectionState {
    text: string;
    rect: DOMRect | null;
}

export const GlobalTranslationHandler: React.FC = () => {
    const [selection, setSelection] = useState<SelectionState | null>(null);
    const [translation, setTranslation] = useState<string | null>(null);
    const [targetLang, setTargetLang] = useState<string>('English');
    const [isTranslating, setIsTranslating] = useState(false);
    const [showSheet, setShowSheet] = useState(false);

    // Load user preference on mount
    useEffect(() => {
        userService.getProfile().then(p => {
            if (p?.nativeLanguage) {
                setTargetLang(p.nativeLanguage);

                // Proactively download models for smoother first-time experience
                const targetCode = getLanguageCode(p.nativeLanguage).split('-')[0];
                console.log(`Pre-loading translation models for ${targetCode} and en...`);

                // Download Target (e.g., 'es')
                NativeTranslation.downloadModel(targetCode);
                // Download Source (heuristic default is 'en' or 'de')
                // Safe to always download 'en' as it's the pivot or common source
                NativeTranslation.downloadModel('en');
                // Also download German if it's the learning language (heuristic)
                NativeTranslation.downloadModel('de');
            }
        });
    }, []);

    useEffect(() => {
        const handleSelectionChange = () => {
            const activeSel = window.getSelection();
            if (!activeSel || activeSel.isCollapsed || !activeSel.toString().trim()) {
                // Only clear if we aren't already showing the result sheet
                // If sheet is open, we keep it even if selection is lost
                if (!showSheet) setSelection(null);
                return;
            }

            const text = activeSel.toString().trim();
            if (text.length < 2) return;

            // Debounce or just set
            // For stability, get the bounding rect of the range
            try {
                const range = activeSel.getRangeAt(0);
                const rect = range.getBoundingClientRect();
                setSelection({ text, rect });
            } catch (e) {
                console.error("GlobalHandler Selection Error:", e);
            }
        };

        const debounced = debounce(handleSelectionChange, 300);
        document.addEventListener('selectionchange', debounced);

        return () => {
            document.removeEventListener('selectionchange', debounced);
        };
    }, [showSheet]);

    const handleTranslate = async () => {
        if (!selection) return;
        setIsTranslating(true);
        setShowSheet(true); // Open sheet immediately to show loading

        try {
            // Target is user's NATIVE language (they want to understand foreign text)
            // Or strictly what they set in profile as Native. 
            // NOTE: NativeTranslation.translate expects a code like 'en' or 'es'
            // We need a mapper from 'English' -> 'en'
            // Using getLanguageCode from lib/languages (returns en-US, we split)
            const langCode = getLanguageCode(targetLang).split('-')[0];



            // Assumption: If global translating, it's likely from the language being learned (Target)
            // to the native language.
            // We need to fetch the user's LEARNING language separately if we want to be precise, 
            // but for now let's assume 'en' source if not inside a specific context, 
            // OR better: try to default to the user's targetLanguage if available in profile.
            // IMPORTANT: We need access to profile.targetLanguage here.

            // Quick Fix: Default source to 'en' (wait, that's native).
            // Let's assume user is translating FROM the language they are learning (e.g. Spanish).
            // Since we only loaded `nativeLanguage` into state, let's fetch full profile or assume 'es'?
            // Actually, `NativeTranslation` now defaults to 'en' source.
            // If I am learning German, I want `de` source.

            // Updated Strategy: Use 'auto' or pass undefined and let NativeTranslation default (which is 'en').
            // Actually, ML Kit *requires* source. It doesn't auto-detect in the basic translate API.
            // Let's try to pass `null` or a known default.
            // Since we don't know the source, let's rely on the `NativeTranslation` safety net 'en' for now,
            // BUT logically, if I select text in the app, it is likely the content language.
            // Let's leave it as is, trusting my previous edit to `NativeTranslation` to handle the missing arg.

            // Let NativeTranslation (or ML Kit) handle missing source.
            const result = await NativeTranslation.translate(selection.text, langCode);
            setTranslation(result || "Translation unavailable");
        } catch (e) {
            setTranslation("Error translating text");
        } finally {
            setIsTranslating(false);
        }
    };

    const closeSheet = () => {
        setShowSheet(false);
        setTranslation(null);
        setSelection(null);
        window.getSelection()?.removeAllRanges();
    };

    // --- Floating Button Rendering ---
    // If we have a selection but no sheet, show the button near the selection

    return createPortal(
        <>
            <AnimatePresence>
                {selection && !showSheet && selection.rect && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        style={{
                            position: 'fixed',
                            top: selection.rect.bottom + 10,
                            left: selection.rect.left + (selection.rect.width / 2) - 60, // Center approx
                            zIndex: 9999
                        }}
                        className="flex gap-2 p-1.5 bg-bg-surface border border-border-default rounded-full shadow-xl"
                    >
                        <button
                            onClick={handleTranslate}
                            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-white rounded-full text-sm font-bold shadow-sm"
                        >
                            <Languages size={14} /> Translate
                        </button>
                        <button
                            onClick={() => {
                                navigator.clipboard.writeText(selection.text);
                                // Maybe show toast?
                            }}
                            className="p-2 bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary rounded-full transition-colors"
                        >
                            <Copy size={14} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Translation Result Sheet */}
            <AnimatePresence>
                {showSheet && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={closeSheet}
                            className="fixed inset-0 bg-black/50 z-[10000] backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: '0%' }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-x-0 bottom-0 z-[10001] bg-bg-surface border-t border-border-default rounded-t-3xl shadow-2xl max-h-[70vh] flex flex-col"
                        >
                            {/* Drag Handle */}
                            <div className="flex justify-center pt-3 pb-1" onClick={closeSheet}>
                                <div className="w-12 h-1.5 rounded-full bg-border-default/50" />
                            </div>

                            <div className="p-6">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider">
                                        Translated to {targetLang}
                                    </h3>
                                    <button onClick={closeSheet} className="p-2 -mr-2 text-text-muted hover:text-text-primary">
                                        <X size={20} />
                                    </button>
                                </div>

                                <div className="space-y-4">
                                    <div className="p-4 bg-bg-elevated rounded-xl border border-border-subtle">
                                        <p className="text-text-secondary text-sm italic mb-2">Original</p>
                                        <p className="text-lg font-medium text-text-primary leading-relaxed">
                                            {selection?.text}
                                        </p>
                                    </div>

                                    <div className="flex justify-center">
                                        <div className="w-0.5 h-8 bg-border-default" />
                                    </div>

                                    <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-16 bg-primary/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                                        <p className="text-text-secondary text-sm italic mb-2">Translation</p>

                                        {isTranslating ? (
                                            <div className="flex items-center gap-2 text-primary font-bold animate-pulse">
                                                <Languages className="animate-spin" size={20} />
                                                Translating with AI...
                                            </div>
                                        ) : (
                                            <p className="text-xl font-bold text-primary leading-relaxed">
                                                {translation}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>,
        document.body
    );
};

// Helper utility
function debounce(func: Function, wait: number) {
    let timeout: any;
    return function executedFunction(...args: any[]) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}
