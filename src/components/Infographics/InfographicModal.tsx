
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Download, Layers, Share2, RefreshCw, Grid, List, ChevronLeft, ChevronRight, FileText, Smartphone, Instagram } from 'lucide-react';
import { SmartSheetRenderer } from './SmartSheetRenderer';
import type { InfographicData } from './SmartSheetRenderer';
import { downloadSmartSheet } from '../../lib/infographicUtils';
import { useGemini } from '../../hooks/useGemini';
import { clsx } from 'clsx';

interface InfographicModalProps {
    isOpen: boolean;
    onClose: () => void;
    librarySet: {
        title: string;
        items: { term: string; definition: string; exampleSentence?: string; contextNotes?: string; }[];
    };
}

export const InfographicModal: React.FC<InfographicModalProps> = ({ isOpen, onClose, librarySet }) => {
    const [mode, setMode] = useState<'local' | 'ai'>('local');
    const [layoutMode, setLayoutMode] = useState<'compact' | 'detailed'>('compact');
    const [format, setFormat] = useState<'ig' | 'poster' | 'a4'>('ig');
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTheme, setActiveTheme] = useState<'emerald' | 'purple' | 'blue' | 'amber'>('emerald');
    const [aiData, setAiData] = useState<InfographicData | null>(null);
    const [isGenerating, setIsGenerating] = useState(false);

    const rendererRef = useRef<HTMLDivElement>(null);
    const { generateInfographicContent } = useGemini();

    // Pagination Logic
    const config = {
        ig: { compact: 8, detailed: 4 },
        poster: { compact: 12, detailed: 5 },
        a4: { compact: 20, detailed: 8 }
    };
    const itemsPerPage = config[format][layoutMode];
    // For AI generated data, we take the mainList directly from aiData. For local, we map from librarySet items.
    // However, if we're in AI mode, Gemini returns a condensed list (usually 5-8 items).
    // If local mode, we have potentially 20+.
    // Let's standardise: if AI, we just show what AI gave us (usually fits on one page or we paginate if > limit).
    // If local, we definitely paginate.

    const allItems = mode === 'ai' && aiData ? aiData.mainList : librarySet.items.map(item => ({
        term: item.term,
        definition: item.definition,
        exampleSentence: item.exampleSentence,
        contextNotes: item.contextNotes
    }));

    const totalPages = Math.ceil(allItems.length / itemsPerPage);
    const slicedItems = allItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const localData: InfographicData = {
        theme: activeTheme,
        title: librarySet.title,
        subtitle: `${librarySet.items.length} Terms ${totalPages > 1 ? `• Part ${currentPage}` : ''}`,
        isAiGenerated: false,
        mainList: slicedItems as any, // Type mismatch workaround for mapped items vs expected shape, schema matches mostly
        footerQuote: "Knowledge is power. Share it."
    };

    const currentData = mode === 'ai' && aiData
        ? { ...aiData, mainList: slicedItems as any, theme: activeTheme, subtitle: aiData.subtitle || `${slicedItems.length} Key Terms` }
        : { ...localData, theme: activeTheme };


    // Reset page when switching modes
    const handleModeSwitch = (newMode: 'local' | 'ai') => {
        setMode(newMode);
        setCurrentPage(1);
    };

    // Reset page when switching layout
    const handleLayoutSwitch = (newLayout: 'compact' | 'detailed') => {
        setLayoutMode(newLayout);
        setCurrentPage(1);
    };

    const handleFormatSwitch = (newFormat: 'ig' | 'poster' | 'a4') => {
        setFormat(newFormat);
        setCurrentPage(1);
    };

    const handleGenerateAI = async () => {
        setIsGenerating(true);
        try {
            const result = await generateInfographicContent(librarySet.items, librarySet.title);
            setAiData({
                ...result,
                theme: activeTheme, // Override theme with user selection or let AI decide? Let's use user selection for control
                isAiGenerated: true
            });
            setMode('ai');
        } catch (error) {
            console.error("Failed to generate AI infographic", error);
            alert("AI Generation Failed. Please try again or check your connection.");
        } finally {
            setIsGenerating(false);
        }
    };



    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="w-full max-w-6xl h-[90vh] bg-[#0f111a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex"
                    >
                        {/* LEFT: Controls */}
                        <div className="w-80 p-6 border-r border-white/10 flex flex-col gap-6 bg-white/5">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Share2 size={20} className="text-emerald-400" /> Smart Sheet
                                </h2>
                                <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                                    <X size={20} className="text-slate-400" />
                                </button>
                            </div>

                            {/* Mode Switcher */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Mode</label>
                                <div className="grid grid-cols-2 gap-2 bg-black/20 p-1 rounded-xl">
                                    <button
                                        onClick={() => handleModeSwitch('local')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            mode === 'local' ? "bg-white/10 text-white shadow" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        <Layers size={14} /> Standard
                                    </button>
                                    <button
                                        onClick={() => {
                                            if (!aiData) handleGenerateAI();
                                            else handleModeSwitch('ai');
                                        }}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            mode === 'ai' ? "bg-purple-500 text-white shadow" : "text-purple-400 hover:text-purple-300"
                                        )}
                                    >
                                        <Sparkles size={14} /> AI Remix
                                    </button>
                                </div>
                            </div>

                            {/* Format Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Format</label>
                                <div className="grid grid-cols-3 gap-2 bg-black/20 p-1 rounded-xl">
                                    <button
                                        onClick={() => handleFormatSwitch('ig')}
                                        className={clsx(
                                            "flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            format === 'ig' ? "bg-white/10 text-white shadow" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        <Instagram size={14} /> IG (4:5)
                                    </button>
                                    <button
                                        onClick={() => handleFormatSwitch('poster')}
                                        className={clsx(
                                            "flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            format === 'poster' ? "bg-white/10 text-white shadow" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        <Smartphone size={14} /> Poster
                                    </button>
                                    <button
                                        onClick={() => handleFormatSwitch('a4')}
                                        className={clsx(
                                            "flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold transition-all",
                                            format === 'a4' ? "bg-white/10 text-white shadow" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        <FileText size={14} /> A4
                                    </button>
                                </div>
                            </div>

                            {/* Theme Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Layout</label>
                                <div className="grid grid-cols-2 gap-2 bg-black/20 p-1 rounded-xl">
                                    <button
                                        onClick={() => handleLayoutSwitch('compact')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            layoutMode === 'compact' ? "bg-white/10 text-white shadow" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        <List size={14} /> Compact
                                    </button>
                                    <button
                                        onClick={() => handleLayoutSwitch('detailed')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            layoutMode === 'detailed' ? "bg-white/10 text-white shadow" : "text-slate-500 hover:text-slate-300"
                                        )}
                                    >
                                        <Grid size={14} /> Detailed
                                    </button>
                                </div>
                            </div>

                            {/* Theme Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Theme</label>
                                <div className="flex gap-2">
                                    {['emerald', 'purple', 'blue', 'amber'].map((t) => (
                                        <button
                                            key={t}
                                            onClick={() => setActiveTheme(t as any)}
                                            className={clsx(
                                                "w-8 h-8 rounded-full border-2 transition-all",
                                                activeTheme === t ? "border-white scale-110" : "border-transparent opacity-50 hover:opacity-100"
                                            )}
                                            style={{ backgroundColor: t === 'emerald' ? '#10b981' : t === 'purple' ? '#a855f7' : t === 'blue' ? '#3b82f6' : '#f59e0b' }}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* AI Regenerate Button */}
                            {mode === 'ai' && (
                                <button
                                    onClick={handleGenerateAI}
                                    disabled={isGenerating}
                                    className="w-full py-3 rounded-xl border border-white/10 hover:bg-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                                >
                                    <RefreshCw size={14} className={isGenerating ? "animate-spin" : ""} />
                                    {isGenerating ? 'Remixing...' : 'Regenerate Content'}
                                </button>
                            )}

                            <div className="flex-1" />

                            {/* Action Button */}
                            <button
                                onClick={() => downloadSmartSheet(rendererRef as React.RefObject<HTMLElement>, `VocabGrab-${librarySet.title}`)}
                                className="w-full py-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all hover:scale-[1.02]"
                            >
                                <Download size={20} />
                                Download PNG
                            </button>
                            <p className="text-[10px] text-slate-500 text-center px-4">
                                Perfect for Instagram Stories or Pinterest.
                            </p>
                        </div>

                        {/* RIGHT: Preview Area */}
                        <div className="flex-1 bg-black/50 p-8 flex items-center justify-center relative overflow-hidden">
                            {/* The actual renderer (Hidden from view, but rendered for capture) */}
                            {/* We scale it down with CSS transform to fit in preview, but keep original size for export */}
                            <div className="transform scale-[0.45] origin-center shadow-2xl border border-white/10 rounded-none">
                                <SmartSheetRenderer
                                    ref={rendererRef}
                                    data={currentData}
                                    layoutMode={layoutMode}
                                    size={format}
                                />
                            </div>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="absolute bottom-8 flex items-center gap-4 bg-black/80 backdrop-blur-md px-6 py-3 rounded-full border border-white/10 shadow-xl">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="p-1 hover:bg-white/10 rounded-full disabled:opacity-30 transition-colors"
                                    >
                                        <ChevronLeft size={20} className="text-white" />
                                    </button>
                                    <span className="text-sm font-bold text-white font-mono">
                                        Page {currentPage} / {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="p-1 hover:bg-white/10 rounded-full disabled:opacity-30 transition-colors"
                                    >
                                        <ChevronRight size={20} className="text-white" />
                                    </button>
                                </div>
                            )}

                            {isGenerating && (
                                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-4">
                                    <Sparkles size={48} className="text-purple-400 animate-pulse" />
                                    <div className="text-white font-bold text-xl">Creating your Cheat Sheet...</div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
