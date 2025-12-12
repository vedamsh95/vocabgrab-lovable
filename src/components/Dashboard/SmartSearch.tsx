import React, { useState } from 'react';
import { Search, ArrowRight, LayoutGrid, Zap, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAllSets } from '../../lib/storage';

const SmartSearch: React.FC = () => {
    const [query, setQuery] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const navigate = useNavigate();
    const sets = getAllSets();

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
        setQuery('');
        navigate(path);
    };

    return (
        <div className="relative z-50">
            <div className={`relative transition-all ${isFocused ? 'scale-105' : ''}`}>
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                    <Search className={`w-4 h-4 ${isFocused ? 'text-emerald-500' : 'text-slate-500'}`} />
                </div>
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                    placeholder="Search features, sets..."
                    className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-12 text-sm text-white focus:outline-none focus:border-emerald-500/50 focus:bg-black/40 transition-all placeholder:text-slate-600"
                />
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                    <div className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-500 font-mono">
                        CTRL+K
                    </div>
                </div>
            </div>

            {/* Dropdown Results */}
            {isFocused && query && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0a0c14] border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                    {filteredFeatures.length > 0 && (
                        <div className="p-2">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 py-1">Features</h4>
                            {filteredFeatures.map(f => (
                                <button
                                    key={f.id}
                                    onClick={() => handleNavigate(f.path)}
                                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-left transition-colors group"
                                >
                                    <f.icon size={14} className="text-slate-400 group-hover:text-emerald-400" />
                                    <span className="text-sm text-slate-300 group-hover:text-white">{f.label}</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {filteredSets.length > 0 && (
                        <div className="p-2 border-t border-white/5">
                            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 py-1">Study Sets</h4>
                            {filteredSets.map(s => (
                                <button
                                    key={s.id}
                                    onClick={() => handleNavigate('/practice')} // Assuming navigating to practice sets active set elsewhere or need to set it
                                    className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-white/5 text-left transition-colors group"
                                >
                                    <div>
                                        <div className="text-sm text-slate-300 group-hover:text-white font-medium">{s.title}</div>
                                        <div className="text-[10px] text-slate-500">{s.targetLanguage}</div>
                                    </div>
                                    <ArrowRight size={12} className="text-slate-600 group-hover:text-emerald-400 opacity-0 group-hover:opacity-100 transition-all" />
                                </button>
                            ))}
                        </div>
                    )}

                    {filteredFeatures.length === 0 && filteredSets.length === 0 && (
                        <div className="p-4 text-center text-xs text-slate-500 italic">
                            No results found.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SmartSearch;
