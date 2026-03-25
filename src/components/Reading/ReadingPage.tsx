import React, { useState, useMemo, useEffect } from 'react';
import { BookOpen, ChevronLeft, Search, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import StandardAppShell from '../Layout/StandardAppShell';
import ReadingLounge from './ReadingLounge';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Logo } from '../Common/Logo';
import { ModuleCard } from '../Common/ModuleCard';
import { getAllSets } from '../../lib/storage';
import { useUIStore } from '../../store/useUIStore';
import { GridViewToggle } from '../Common/GridViewToggle';
import HelpButton from '../Common/HelpButton';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent, StudySet, VocabItem } from '../../types/schema';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import { getDifficultyText } from '../../utils/difficulty';

type ReadingSectionWithSource = ReadingContent & {
  createdAt?: string;
  sourceSetId?: string;
  sourceSetTitle?: string;
  sourceVocabulary?: VocabItem[];
  sourceFormulaLinks?: {
    sentenceId: string;
    blueprintId: string;
    blueprintName: string;
    structureFormula?: string;
    linkStrength?: 'explicit' | 'supporting';
    rationale?: string;
  }[];
  sourceSupersetId?: string;
};

type SupersetLikeSet = StudySet & {
  isSuperset?: boolean;
  supersetMeta?: {
    formulaLinks?: {
      sentenceId: string;
      blueprintId: string;
      blueprintName: string;
      structureFormula?: string;
      linkStrength?: 'explicit' | 'supporting';
      rationale?: string;
    }[];
  };
};

const ReadingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { mobileViewMode } = useUIStore();
  const [filter, setFilter] = useState<'all' | 'conversation' | 'news' | 'story'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'language' | 'difficulty' | 'lastUsed'>('date');
  const [isLoading, setIsLoading] = useState(true);
  const [sections, setSections] = useState<ReadingSectionWithSource[]>([]);

  const userId = useProgressStore((state) => state.userId);
  const sectionParam = searchParams.get('section');
  const fromSupersetParam = searchParams.get('fromSuperset');

  useEffect(() => {
    const loadContent = () => {
      if (userId) {
        const allSets = getAllSets(userId) as SupersetLikeSet[];
        const allSections: ReadingSectionWithSource[] = allSets.flatMap((set) =>
          (set.readingSections || []).map((section) => ({
            ...section,
            createdAt: set.createdAt,
            sourceSetId: set.id,
            sourceSetTitle: set.title,
            sourceVocabulary: set.vocabulary || [],
            sourceFormulaLinks: set.supersetMeta?.formulaLinks || [],
            sourceSupersetId: set.isSuperset ? set.id : undefined,
          })),
        );
        // Deduplicate by ID just in case
        const uniqueSections = Array.from(new Map(allSections.map((s) => [s.id, s])).values());
        setSections(uniqueSections);
        setIsLoading(false);
      }
    };

    loadContent();
    window.addEventListener('storage-update', loadContent);
    return () => window.removeEventListener('storage-update', loadContent);
  }, [userId]);

  useEffect(() => {
    if (sectionParam) {
      setSelectedId(sectionParam);
    }
  }, [sectionParam]);

  const filteredSections = useMemo(() => {
    let result = sections.filter((s) => {
      const matchesFilter = filter === 'all' || s.mode.toLowerCase() === filter;
      const matchesSearch =
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
          const levels = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5, C2: 6 };
          const aLvl = levels[a.metadata?.cefrLevel as keyof typeof levels] || 0;
          const bLvl = levels[b.metadata?.cefrLevel as keyof typeof levels] || 0;
          return aLvl - bLvl;
        }
        case 'lastUsed':
          // Fallback to createdAt if lastAccessedAt isn't present
          return (
            new Date((b as any).metadata?.lastAccessedAt || (b as any).createdAt || 0).getTime() -
            new Date((a as any).metadata?.lastAccessedAt || (a as any).createdAt || 0).getTime()
          );
        case 'date':
        default:
          return (
            new Date((b as any).createdAt || 0).getTime() -
            new Date((a as any).createdAt || 0).getTime()
          );
      }
    });

    return result;
  }, [sections, filter, searchQuery, sortBy]);

  const selectedSection = useMemo(
    () => sections.find((s) => s.id === selectedId),
    [sections, selectedId],
  );

  const handleBackFromSection = () => {
    if (fromSupersetParam) {
      navigate(`/superset/${fromSupersetParam}`);
      return;
    }
    setSelectedId(null);
  };

  return (
    <StandardAppShell
      header={
        <>
          <PageHeader
            leading={
              selectedId ? (
                <button
                  onClick={handleBackFromSection}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : fromSupersetParam ? (
                <button
                  onClick={handleBackFromSection}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : (
                <Logo showText={false} iconClassName="w-7 h-7" className="!gap-0" />
              )
            }
            title={selectedSection ? selectedSection.title : 'Reading'}
            meta={
              selectedSection
                ? `${selectedSection.mode.toUpperCase()} • ${getDifficultyText(selectedSection.metadata?.cefrLevel)}${selectedSection.sourceSupersetId ? ' • SUPERSET' : ''}`
                : 'Explore stories and conversations'
            }
            actions={
              <div className="flex items-center gap-3">
                <GridViewToggle />
                <HelpButton feature="reading" />
              </div>
            }
          />
          <MobileTopBar
            leading={
              selectedId ? (
                <button
                  onClick={handleBackFromSection}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : fromSupersetParam ? (
                <button
                  onClick={handleBackFromSection}
                  className="p-2 -ml-2 text-text-muted hover:text-text-primary rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
              ) : (
                <Logo showText={false} iconClassName="w-6 h-6" className="!gap-0" />
              )
            }
            title={selectedSection ? selectedSection.title : 'Reading'}
            actions={<GridViewToggle />}
          />
        </>
      }
    >
      <div className="max-w-7xl mx-auto w-full">
        {selectedSection ? (
          <ErrorBoundary label="Reading Content" showRetry onRetry={() => setSelectedId(null)}>
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <ReadingLounge
                content={selectedSection}
                onBack={handleBackFromSection}
                sourceVocabulary={selectedSection?.sourceVocabulary || []}
                formulaLinks={selectedSection?.sourceFormulaLinks || []}
              />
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
                        filter === t
                          ? 'bg-primary/10 text-primary shadow-sm'
                          : 'text-text-muted hover:text-text-primary',
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative w-full sm:w-64">
                    <Search
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                      size={16}
                    />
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
              <div
                className={clsx(
                  'grid gap-6 mb-20',
                  mobileViewMode === 'grid'
                    ? 'grid-cols-2 sm:grid-cols-2'
                    : 'grid-cols-1 sm:grid-cols-2',
                  'lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
                )}
              >
                {/* Generate New Card (leading element) */}
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate('/import?mode=ai&type=reading')}
                  className="relative h-[250px] w-full rounded-[32px] border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 transition-all group flex flex-col items-center justify-center text-center p-6 shadow-sm active:scale-[0.98]"
                >
                  <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500">
                    <Sparkles className="text-primary" size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-text-primary mb-2">Generate Story</h3>
                  <p className="text-sm text-text-muted px-4 leading-relaxed">
                    Let AI create a custom reading experience for you.
                  </p>
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-3xl" />
                </motion.button>

                {filteredSections.map((section) => (
                  <ModuleCard
                    key={section.id}
                    title={section.title}
                    themeColor="primary"
                    icon={<BookOpen size={16} />}
                    topRightMetrics={null}
                    bottomTags={[
                      getDifficultyText(section.metadata?.cefrLevel),
                      `${section.metadata?.estimatedMinutes || '5'}M`,
                      ...(section.content?.[0]?.grammarTags || []),
                    ]}
                    onClick={() => setSelectedId(section.id)}
                  />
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
