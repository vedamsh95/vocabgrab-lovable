import React, { useState, useEffect } from 'react';
import { Search, ArrowRight, LayoutGrid, Zap, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAllSets } from '../../lib/storage';
import { supabase } from '../../lib/auth';
import type { StudySet } from '../../types/schema';
import { logActivity } from '../../lib/analytics';

const SmartSearch: React.FC = () => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const [sets, setSets] = useState<StudySet[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            if (data.user?.id) {
                setSets(getAllSets(data.user.id));
            }
        });
    }, []);

    const features = [
        { id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutGrid },
        { id: 'library', label: 'Library', path: '/library', icon: BookOpen },
        { id: 'practice', label: 'Practice Arena', path: '/practice', icon: Zap },
        { id: 'prosody', label: 'Prosody Lab', path: '/prosody', icon: Zap },
        { id: 'roleplay', label: 'Roleplay Arena', path: '/roleplay', icon: Zap },
        { id: 'grammar', label: 'Grammar Lab', path: '/grammar', icon: Zap },
        { id: 'reader', label: 'Reading Lounge', path: '/reader', icon: Zap },
        { id: 'import', label: 'Import Studio', path: '/import', icon: Zap },
    ];

    const filteredSets = query ? sets.filter(s => s.title.toLowerCase().includes(query.toLowerCase())).slice(0, 3) : [];
    const filteredFeatures = query ? features.filter(f => f.label.toLowerCase().includes(query.toLowerCase())) : [];

    const handleNavigate = (path: string) => {
        if (query.trim()) {
            logActivity('SEARCH_SELECT', { query, path });
        }
        setQuery('');
        navigate(path);
    };

    return (
        <div className="relative z-50">
            <div className={`relative transition-all ${isFocused ? 'scale-105' : ''}`}>
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <Search className={`w-4 h-4 ${isFocused ? 'text-primary' : 'text-text-muted'}`} />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => {
                        if (query.trim()) {
                            // Delayed log to see if they select something first? 
                            // Simplify: just log query.
                            logActivity('SEARCH_QUERY', { query });
                        }
                        setTimeout(() => setIsFocused(false), 200);
                    }}
                    placeholder="Search features, sets..."
                    className="input w-full pl-10 pr-12"
                />
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                    <div className="px-1.5 py-0.5 rounded bg-bg-elevated border border-border-default text-[10px] text-text-muted font-mono">
                        CTRL+K
                    </div>
                </div>
            </div>

            {/* Dropdown Results */}
            {isFocused && query && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-bg-surface border border-border-default rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {filteredFeatures.length > 0 && (
                        <div className="p-2">
                            <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-2 py-1">Features</h4>
                            {filteredFeatures.map(f => (
                                <button
                                    key={f.id}
                                    onClick={() => handleNavigate(f.path)}
                                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-left transition-colors group"
                                >
                                    <f.icon size={14} className="text-text-muted group-hover:text-primary" />
                                    <span className="text-sm text-text-secondary group-hover:text-text-primary">{f.label}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {filteredSets.length > 0 && (
                        <div className="p-2 border-t border-border-subtle">
                            <h4 className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-2 py-1">Study Sets</h4>
                            {filteredSets.map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => handleNavigate('/practice')}
                                    className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 text-left transition-colors group"
                                >
                                    <div>
                                        <div className="text-sm text-text-secondary group-hover:text-text-primary font-medium">{s.title}</div>
                                        <div className="text-[10px] text-text-muted">{s.targetLanguage}</div>
                                    </div>
                                    <ArrowRight size={12} className="text-text-disabled group-hover:text-primary opacity-0 group-hover:opacity-100 transition-all" />
                                </button>
                            ))}
                        </div>
                    )}

                    {filteredFeatures.length === 0 && filteredSets.length === 0 && (
                        <div className="p-4 text-center text-xs text-text-muted italic">
                            No results found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SmartSearch;
