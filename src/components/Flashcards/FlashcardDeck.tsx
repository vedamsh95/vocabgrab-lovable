import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getActiveSet } from '../../lib/storage';
import { supabase } from '../../lib/auth';
// Logo import removed
import HelpButton from '../Common/HelpButton';
import { clsx } from 'clsx';
import InfinityDeck from '../BloomScroll/InfinityDeck';
import type { StudySet, BloomCard } from '../../types/schema';

const FlashcardDeck: React.FC<{ embedded?: boolean; activeSet?: StudySet }> = ({ embedded, activeSet: propSet }) => {
    const [userId, setUserId] = useState<string | undefined>();
    const [reloadKey, setReloadKey] = useState(0);

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user) setUserId(data.user.id);
        });
    }, []);

    const activeSet = propSet || (userId ? getActiveSet(userId) : null);

    // Filter valid cards
    const rawCards = activeSet?.flashcards || [];

    // Map to BloomCard format
    const bloomCards: BloomCard[] = useMemo(() => {
        return rawCards.map((fc, index) => ({
            id: `fc-${index}`,
            type: 'quick_recall',
            interaction: 'tap_reveal',
            front: {
                icon: '⚡',
                title: 'Quick Recall',
                content: fc.front,
                subtext: 'Tap to flip'
            },
            back: {
                content: fc.back,
                tip: 'Did you know this?'
            },
            srsId: `manual-fc-${index}`, // Temporary ID, real SRS tracks store-based IDs usually
            language: activeSet?.targetLanguage || 'English'
        }));
    }, [rawCards, activeSet?.targetLanguage]);

    if (!activeSet) {
        return (
            <div className="p-10 text-center">
                <h2 className="text-xl font-bold text-text-primary">No Study Set Selected</h2>
                <Link to="/import" className="text-primary hover:underline">Import a set first</Link>
            </div>
        );
    }

    if (rawCards.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-transparent">
                <h2 className="text-xl font-bold text-text-primary">No Flashcards in set</h2>
            </div>
        );
    }

    return (
        <div className={clsx("flex flex-col overflow-hidden", embedded ? "h-[600px] w-full" : "h-screen bg-bg-base")}>
            {/* Header for Non-Embedded Mode */}
            {!embedded && (
                <div className="absolute top-0 left-0 right-0 z-10 p-4 flex items-center justify-between pointer-events-none">
                    <div className="pointer-events-auto">
                        <Link to="/dashboard" className="p-2 bg-bg-base/80 backdrop-blur rounded-full flex items-center justify-center shadow-sm border border-border-default">
                            <ArrowLeft className="w-5 h-5 text-text-muted" />
                        </Link>
                    </div>
                    <div className="pointer-events-auto">
                        <HelpButton feature="flashcards" />
                    </div>
                </div>
            )}

            {/* Infinity Deck Instance */}
            <div className="flex-1 w-full h-full relative" key={reloadKey}>
                <InfinityDeck
                    cards={bloomCards}
                    showStats={!embedded}
                    onReload={() => setReloadKey(prev => prev + 1)}
                />
            </div>
        </div>
    );
};

export default FlashcardDeck;
