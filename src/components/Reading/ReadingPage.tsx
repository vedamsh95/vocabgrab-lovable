import React, { useState, useMemo, useEffect } from 'react';
import { 
  BookOpen, 
  Clock, 
  Target, 
  ChevronLeft,
  Search,
  Sparkles
} from 'lucide-react';
import { clsx } from 'clsx';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import StandardAppShell from '../Layout/StandardAppShell';
import ReadingLounge from './ReadingLounge';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Logo } from '../Common/Logo';
import { getAllSets } from '../../lib/storage';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent } from '../../types/schema';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';

const ReadingPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'conversation' | 'news' | 'story'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'language' | 'difficulty' | 'lastUsed'>('date');
  const [isLoading, setIsLoading] = useState(true);
  const [sections, setSections] = useState<ReadingContent[]>([]);

  const userId = useProgressStore((state) => state.userId);

  useEffect(() => {
    const loadContent = () => {
      if (userId) {
        const allSets = getAllSets(userId);
        const allSections = allSets.flatMap(set => 
          (set.readingSections || []).map(section => ({
            ...section,
            createdAt: set.createdAt // Attach parent set's creation date for sorting
          }))
        );
        // Deduplicate by ID just in case
        const uniqueSections = Array.from(new Map(allSections.map(s => [s.id, s])).values());
        setSections(uniqueSections);
        setIsLoading(false);
      }
    };

    loadContent();
    window.addEventListener('storage-update', loadContent);
    return () => window.removeEventListener('storage-update', loadContent);
  }, [userId]);

  const filteredSections = useMemo(() => {
    let result = sections.filter((s) => {
      const matchesFilter = filter === 'all' || s.mode.toLowerCase() === filter;
      const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.conversationContext?.summary?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });

    // Sort Logic
    result.sort((a, b) => {
      switch (sortBy) {
        case 'language':
          return (a.targetLanguage || '').localeCompare(b.targetLanguage || '');
        case 'difficulty': {
          // A rudimentary way to sort CEFR levels A1 -> C2
          const levels = { 'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6 };
          const aLvl = levels[(a.metadata?.cefrLevel as keyof typeof levels)] || 0;
          const bLvl = levels[(b.metadata?.cefrLevel as keyof typeof levels)] || 0;
          return aLvl - bLvl;
        }
        case 'lastUsed':
           // Fallback to createdAt if lastAccessedAt isn't present
           return new Date((b as any).metadata?.lastAccessedAt || (b as any).createdAt || 0).getTime() - 
                  new Date((a as any).metadata?.lastAccessedAt || (a as any).createdAt || 0).getTime();
        case 'date':
        default:
          return new Date((b as any).createdAt || 0).getTime() - new Date((a as any).createdAt || 0).getTime();
      }
    });

    return result;
  }, [sections, filter, searchQuery, sortBy]);

  const selectedSection = useMemo(() => 
    sections.find((s) => s.id === selectedId), [sections, selectedId]
  );

  return (
    <StandardAppShell
      header={
        <>
          <PageHeader
            leading={
              selectedId ? (
                <button
                  onClick={() => setSelectedId(null)}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : (
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              )
            }
            title={selectedSection ? selectedSection.title : "Reading"}
            meta={selectedSection ? `${selectedSection.mode.toUpperCase()} • ${selectedSection.metadata?.cefrLevel || 'B1'}` : "Explore stories and conversations"}
          />
          <MobileTopBar
            leading={
              selectedId ? (
                <button
                  onClick={() => setSelectedId(null)}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : (
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              )
            }
            title={selectedSection ? selectedSection.title : "Reading"}
          />
        </>
      }
    >
      <div className="max-w-7xl mx-auto w-full">
        {selectedSection ? (
          <ErrorBoundary label="Reading Content" showRetry onRetry={() => setSelectedId(null)}>
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <ReadingLounge content={selectedSection} onBack={() => setSelectedId(null)} />
            </div>
          </ErrorBoundary>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-500 p-4 sm:p-6 lg:p-8">
            {/* Toolbar: Filter Tabs & Search */}
            <div className="flex flex-col gap-4 bg-bg-elevated/50 p-4 rounded-2xl border border-border-default/50 backdrop-blur-sm">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex bg-bg-surface p-1 rounded-xl w-full sm:w-auto overflow-x-auto no-scrollbar border border-border-default">
                  {(['all', 'conversation', 'news', 'story'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setFilter(t)}
                      className={clsx(
                        'flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-bold capitalize transition-all whitespace-nowrap',
                        filter === t ? 'bg-primary/10 text-primary shadow-sm' : 'text-text-muted hover:text-text-primary',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" size={16} />
                    <input 
                      type="text"
                      placeholder="Search library..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-bg-surface border border-border-default rounded-xl text-[13px] outline-none focus:ring-2 focus:ring-primary/50 transition-all font-medium"
                    />
                  </div>
                  
                  {/* Sort Dropdown */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="px-3 py-2 bg-bg-surface border border-border-default rounded-xl text-[13px] font-bold text-text-secondary outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                  >
                    <option value="date">Date Added</option>
                    <option value="lastUsed">Last Used</option>
                    <option value="language">Language</option>
                    <option value="difficulty">Difficulty</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Content list */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                  <div key={i} className="h-64 rounded-3xl bg-bg-elevated animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 mb-20">
                {/* Generate New Card (leading element) */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/import?mode=ai&type=reading')}
                  className="relative h-64 rounded-[32px] border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-all group flex flex-col items-center justify-center text-center p-6 shadow-sm active:scale-[0.98]"
                >
                  <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                    <Sparkles className="text-primary" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2">Generate Story</h3>
                  <p className="text-sm text-text-muted px-4 leading-relaxed">Let AI create a custom reading experience for you.</p>
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
                </motion.button>

                {filteredSections.map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setSelectedId(section.id)}
                    className="group bg-bg-surface border border-border-default rounded-[32px] overflow-hidden hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/5 transition-all text-left flex flex-col h-full active:scale-[0.98]"
                  >
                    {/* Visual Header */}
                    <div className="h-32 bg-gradient-to-br from-primary/10 via-primary/5 to-bg-surface p-6 flex flex-col justify-between relative overflow-hidden shrink-0">
                      <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700" />
                      <div className="z-10 flex justify-between items-start">
                        <span className="px-3 py-1 bg-bg-surface/80 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest text-primary border border-primary/20">
                          {section.mode}
                        </span>
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                          <BookOpen size={16} />
                        </div>
                      </div>
                      <div className="z-10 flex items-center gap-2">
                        <span className="text-[10px] font-black text-text-muted flex items-center gap-1.5 uppercase tracking-wider">
                          <Target size={12} className="text-primary" />
                          {section.metadata?.cefrLevel || 'B1'}
                        </span>
                        <div className="w-1 h-1 rounded-full bg-border-default" />
                        <span className="text-[10px] font-black text-text-muted flex items-center gap-1.5 uppercase tracking-wider">
                          <Clock size={12} className="text-primary" />
                          {section.metadata?.estimatedMinutes || '5'}m
                        </span>
                      </div>
                    </div>

                    {/* Content Body */}
                    <div className="p-6 flex-1 flex flex-col">
                      <h3 className="text-lg font-bold text-text-primary leading-tight group-hover:text-primary transition-colors line-clamp-2">
                        {section.title}
                      </h3>
                      <p className="text-xs text-text-muted mt-2 line-clamp-3 leading-relaxed font-medium">
                        {section.conversationContext?.summary || 'Deepen your understanding through immersive reading and interactive analysis.'}
                      </p>

                      <div className="mt-auto pt-4">
                        {/* Grammar Focus Tags */}
                        {section.content?.[0]?.grammarTags && (
                          <div className="flex flex-wrap gap-1.5">
                            {section.content[0].grammarTags.slice(0, 3).map((tag, idx) => {
                              const colors = [
                                'text-blue-500 bg-blue-500/10 border-blue-500/20',
                                'text-purple-500 bg-purple-500/10 border-purple-500/20',
                                'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
                              ];
                              return (
                                <span
                                  key={idx}
                                  className={clsx(
                                    'px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border whitespace-nowrap',
                                    colors[idx % colors.length],
                                  )}
                                >
                                  {tag.split(':')[1] || tag}
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </StandardAppShell>
  );
};

export default ReadingPage;
