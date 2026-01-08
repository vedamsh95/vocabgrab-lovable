import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Table, Layers, Zap, ArrowLeft } from 'lucide-react';
import { clsx } from 'clsx';
import { getActiveSet } from '../../lib/storage';
import Logo from '../Common/Logo';
import HelpButton from '../Common/HelpButton';
import VocabTable from '../Vocab/VocabTable';
import FlashcardDeck from '../Flashcards/FlashcardDeck';
import PracticeArena from '../Practice/PracticeArena';

type Tab = 'lexicon' | 'flashcards' | 'practice';

const VocabularyStudio: React.FC = () => {
    const activeSet = getActiveSet();
    const [searchParams, setSearchParams] = useSearchParams();

    // Initialize tab from URL or default to lexicon
    const initialTab = (searchParams.get('tab') as Tab) || 'lexicon';
    const [activeTab, setActiveTab] = useState<Tab>(initialTab);

    // Update URL when tab changes
    const handleTabChange = (tab: Tab) => {
        setActiveTab(tab);
        setSearchParams({ tab });
    };

    if (!activeSet) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-12 bg-transparent">
                <div className="max-w-xl">
                    <h1 className="text-3xl font-bold text-white mb-4">No Study Set Selected</h1>
                    <Link to="/import" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-4">
                        Select or Import a Set
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0c14] text-slate-200 font-sans pb-24">
            {/* Unified Studio Header */}
            <div className="sticky top-0 z-40 bg-[#0a0c14]/80 backdrop-blur-md border-b border-white/5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Left: Branding & Back */}
                        <div className="flex items-center gap-4">
                            <Logo size="small" showText={false} />
                            <Link to="/dashboard" className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors">
                                <ArrowLeft className="w-5 h-5 text-slate-400" />
                            </Link>
                            <div className="hidden md:block">
                                <h1 className="text-lg font-bold text-white leading-tight">{activeSet.title}</h1>
                                <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
                                    <span>{activeSet.targetLanguage.toUpperCase()}</span>
                                    <span>•</span>
                                    <span>{activeSet.vocabulary?.length || 0} ITEMS</span>
                                </div>
                            </div>
                        </div>

                        {/* Center: Navigation Tabs */}
                        <div className="flex items-center gap-1 bg-white/5 p-1 rounded-xl">
                            <button
                                onClick={() => handleTabChange('lexicon')}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                    activeTab === 'lexicon' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-white"
                                )}
                            >
                                <Table size={16} />
                                <span className="hidden sm:inline">Lexicon</span>
                            </button>
                            <button
                                onClick={() => handleTabChange('flashcards')}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                    activeTab === 'flashcards' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-white"
                                )}
                            >
                                <Layers size={16} />
                                <span className="hidden sm:inline">Flashcards</span>
                            </button>
                            <button
                                onClick={() => handleTabChange('practice')}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
                                    activeTab === 'practice' ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" : "text-slate-400 hover:text-white"
                                )}
                            >
                                <Zap size={16} />
                                <span className="hidden sm:inline">Arena</span>
                            </button>
                        </div>

                        {/* Right: Actions */}
                        <div className="flex items-center gap-2">
                            <HelpButton feature="studio" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in duration-500">
                {activeTab === 'lexicon' && <VocabTable embedded />}
                {activeTab === 'flashcards' && <FlashcardDeck embedded />}
                {activeTab === 'practice' && <PracticeArena embedded />}
            </div>
        </div>
    );
};

export default VocabularyStudio;
