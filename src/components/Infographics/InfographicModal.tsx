import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Share2, Grid, List, ChevronLeft, ChevronRight, FileText, Smartphone, ArrowDownToLine, Hash } from 'lucide-react';
import { SmartSheetRenderer } from './SmartSheetRenderer';
import type { InfographicData } from './SmartSheetRenderer';
import { downloadSmartSheet } from '../../lib/infographicUtils';
import { clsx } from 'clsx';

export type ShareableContent =
    | { type: 'vocab'; title: string; items: { term: string; definition: string; exampleSentence?: string; contextNotes?: string; }[] }
    | { type: 'blueprint'; title: string; items: { sentence: string; translation: string; breakdown: string }[] }
    | { type: 'cheatcode'; title: string; items: { toolName: string; formula: string; example: string; usageScenario?: string }[] }
    | { type: 'reading'; title: string; items: { sentence: string; translation: string; formationNote: string; grammarTags?: string[]; nuanceNote?: string }[] };

interface InfographicModalProps {
    isOpen: boolean;
    onClose: () => void;
    content: ShareableContent;
}

export const InfographicModal: React.FC<InfographicModalProps> = ({ isOpen, onClose, content }) => {
    const [layoutMode, setLayoutMode] = useState<'compact' | 'detailed'>('compact');
    const [format, setFormat] = useState<'ig' | 'poster' | 'tall'>('ig');
    const [currentPage, setCurrentPage] = useState(1);
    const [activeTheme, setActiveTheme] = useState<'emerald' | 'purple' | 'blue' | 'amber'>('emerald');
    const [continuousNumbering, setContinuousNumbering] = useState(false);

    const rendererRef = useRef<HTMLDivElement>(null);

    // Reset page when switching layout
    const handleLayoutSwitch = (newLayout: 'compact' | 'detailed') => {
        setLayoutMode(newLayout);
        setCurrentPage(1);
    };

    const handleFormatSwitch = (newFormat: 'ig' | 'poster' | 'tall') => {
        setFormat(newFormat);
        setCurrentPage(1);
    };

    // Auto-set layout for Reading (needs detailed view for single-item focus)
    React.useEffect(() => {
        if (content.type === 'reading') {
            setLayoutMode('detailed');
        } else {
            // Optional: Reset to compact for others? Or keep user preference? 
            // Better to leave as is or default to compact for list types
            setLayoutMode('compact');
        }
    }, [content.type]);

    // Pagination Logic
    const config = {
        ig: { compact: 8, detailed: 4 },
        poster: { compact: 10, detailed: 5 },
        tall: { compact: 20, detailed: 10 }
    };

    // Override for rich content types (Blueprints/CheatCodes need more space)
    // Override for rich content types (Blueprints/CheatCodes need more space)
    const isRichContent = content.type === 'blueprint' || content.type === 'cheatcode' || content.type === 'reading';
    const itemsPerPage = isRichContent
        ? (content.type === 'reading' ? 1 : layoutMode === 'compact' ? 2 : 1) // Reading = 1 (Focus), Others = 2 (Compact)
        : config[format][layoutMode];

    // Standardize data mapping
    const allItems = content.items.map(item => {
        if (content.type === 'vocab') {
            const v = item as any; // TS inference helper
            return {
                term: v.term,
                definition: v.definition,
                exampleSentence: v.exampleSentence,
                contextNotes: v.contextNotes
            };
        } else if (content.type === 'blueprint') {
            const b = item as any;
            return {
                term: b.sentence,
                definition: b.translation,
                exampleSentence: b.breakdown, // Using the "Example" box for detailed breakdown
                tag: 'Deconstruction'
            };
        } else if (content.type === 'reading') {
            const r = item as any;
            return {
                term: r.sentence,
                definition: r.translation,
                exampleSentence: r.formationNote || r.smartLesson, // Core Formula
                tagsList: r.grammarTags,
                secondaryNote: r.nuanceNote,
                tag: 'Reading Focus'
            };
        } else {
            // CheatCode
            const c = item as any;
            return {
                term: c.toolName,
                definition: c.formula,
                exampleSentence: c.example,
                contextNotes: c.usageScenario, // Usage Scenario
                tag: 'Cheat Code'
            };
        }
    });

    const totalPages = Math.ceil(allItems.length / itemsPerPage);
    const slicedItems = allItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Calculate start number for current page
    const startNumber = continuousNumbering ? ((currentPage - 1) * itemsPerPage) + 1 : 1;

    const currentData: InfographicData = {
        theme: activeTheme,
        title: content.title,
        subtitle: `${content.items.length} Items • ${content.type === 'vocab' ? 'Vocabulary' : content.type === 'blueprint' ? 'Blueprints' : content.type === 'cheatcode' ? 'Cheat Codes' : 'Reading Focus'} ${totalPages > 1 ? `• Part ${currentPage}` : ''}`,
        mainList: slicedItems,
        footerQuote: "Knowledge is power. Share it.",
        sourceType: content.type // Pass source type to renderer
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-scrim backdrop-blur-md">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="w-full max-w-6xl h-[90vh] bg-bg-surface border border-border-default rounded-3xl overflow-hidden shadow-2xl flex"
                    >
                        {/* LEFT: Controls */}
                        <div className="w-80 p-6 border-r border-border-default flex flex-col gap-6 bg-bg-elevated">
                            <div className="flex items-center justify-between">
                                <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
                                    <Share2 size={20} className="text-primary" /> Smart Sheet
                                </h2>
                                <button onClick={onClose} className="p-2 hover:bg-bg-elevated-hover rounded-lg transition-colors">
                                    <X size={20} className="text-text-muted" />
                                </button>
                            </div>

                            {/* Format Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Format</label>
                                <div className="grid grid-cols-3 gap-2 bg-bg-surface p-1 rounded-xl">
                                    <button
                                        onClick={() => handleFormatSwitch('ig')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            format === 'ig' ? "bg-bg-elevated-hover text-text-primary shadow" : "text-text-secondary hover:text-text-primary"
                                        )}
                                    >
                                        <Smartphone size={14} /> IG Story
                                    </button>
                                    <button
                                        onClick={() => handleFormatSwitch('poster')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            format === 'poster' ? "bg-bg-elevated-hover text-text-primary shadow" : "text-text-secondary hover:text-text-primary"
                                        )}
                                    >
                                        <FileText size={14} /> Poster
                                    </button>
                                    <button
                                        onClick={() => handleFormatSwitch('tall')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            format === 'tall' ? "bg-bg-elevated-hover text-text-primary shadow" : "text-text-secondary hover:text-text-primary"
                                        )}
                                    >
                                        <ArrowDownToLine size={14} /> Tall
                                    </button>
                                </div>
                            </div>

                            {/* Options */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Options</label>
                                <button
                                    onClick={() => setContinuousNumbering(!continuousNumbering)}
                                    className={clsx(
                                        "w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all",
                                        continuousNumbering
                                            ? "bg-primary/10 border-primary/50 text-primary"
                                            : "bg-bg-surface border-border-subtle text-text-muted hover:border-border-default"
                                    )}
                                >
                                    <div className="flex items-center gap-3">
                                        <Hash size={16} />
                                        <span className="text-sm font-medium">Continuous Numbering</span>
                                    </div>
                                    <div className={`w-8 h-4 rounded-full relative transition-colors ${continuousNumbering ? 'bg-primary' : 'bg-bg-elevated-hover'}`}>
                                        <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-all ${continuousNumbering ? 'left-4.5' : 'left-0.5'}`}
                                            style={{ left: continuousNumbering ? '18px' : '2px' }}
                                        />
                                    </div>
                                </button>
                            </div>

                            {/* Layout Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Layout</label>
                                <div className="grid grid-cols-2 gap-2 bg-bg-surface p-1 rounded-xl">
                                    <button
                                        onClick={() => handleLayoutSwitch('compact')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            layoutMode === 'compact' ? "bg-bg-elevated-hover text-text-primary shadow" : "text-text-secondary hover:text-text-primary"
                                        )}
                                    >
                                        <List size={14} /> Compact
                                    </button>
                                    <button
                                        onClick={() => handleLayoutSwitch('detailed')}
                                        className={clsx(
                                            "flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition-all",
                                            layoutMode === 'detailed' ? "bg-bg-elevated-hover text-text-primary shadow" : "text-text-secondary hover:text-text-primary"
                                        )}
                                    >
                                        <Grid size={14} /> Detailed
                                    </button>
                                </div>
                            </div>

                            {/* Theme Selector */}
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-text-muted uppercase tracking-wider">Theme</label>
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

                            <div className="flex-1" />

                            {/* Action Button */}
                            <button
                                onClick={() => downloadSmartSheet(rendererRef as React.RefObject<HTMLElement>, `VocabGrab-${content.title}`)}
                                className="w-full py-4 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                            >
                                <Download size={20} />
                                Download PNG
                            </button>
                            <p className="text-[10px] text-text-muted text-center px-4">
                                Perfect for Instagram Stories or Pinterest.
                            </p>
                        </div>

                        {/* RIGHT: Preview Area */}
                        <div className="flex-1 bg-bg-surface/50 p-8 flex items-center justify-center relative overflow-hidden">
                            {/* The actual renderer (Hidden from view, but rendered for capture) */}
                            {/* We scale it down with CSS transform to fit in preview, but keep original size for export */}
                            <div className="transform scale-[0.45] origin-center shadow-2xl border border-border-default rounded-none">
                                <SmartSheetRenderer
                                    ref={rendererRef}
                                    data={currentData}
                                    layoutMode={layoutMode}
                                    size={format}
                                    startNumber={startNumber}
                                />
                            </div>

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                                <div className="absolute bottom-8 flex items-center gap-4 bg-bg-inverse/80 backdrop-blur-md px-6 py-3 rounded-full border border-border-default shadow-xl">
                                    <button
                                        onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                        disabled={currentPage === 1}
                                        className="p-1 hover:bg-bg-elevated-hover rounded-full disabled:opacity-30 transition-colors"
                                    >
                                        <ChevronLeft size={20} className="text-white" />
                                    </button>
                                    <span className="text-sm font-bold text-white font-mono">
                                        Page {currentPage} / {totalPages}
                                    </span>
                                    <button
                                        onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                        disabled={currentPage === totalPages}
                                        className="p-1 hover:bg-bg-elevated-hover rounded-full disabled:opacity-30 transition-colors"
                                    >
                                        <ChevronRight size={20} className="text-white" />
                                    </button>
                                </div>
                            )}

                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
