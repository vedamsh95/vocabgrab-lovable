import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import StandardAppShell from '../Layout/StandardAppShell';
import ReadingLounge from './ReadingLounge';
import { ErrorBoundary } from '../Common/ErrorBoundary';
import { Logo } from '../Common/Logo';
import { getAllSets, setActiveSetId } from '../../lib/storage';
import HelpButton from '../Common/HelpButton';
import { useProgressStore } from '../../store/useProgressStore';
import type { ReadingContent, StudySet, VocabItem } from '../../types/schema';
import { PageHeader } from '../Layout/PageHeader';
import { MobileTopBar } from '../Layout/MobileTopBar';
import ModuleEntryGrid from '../Common/ModuleEntryGrid';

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
  const [selectedId, setSelectedId] = useState<string | null>(searchParams.get('section'));
  const [sections, setSections] = useState<ReadingSectionWithSource[]>([]);
  const [showGrid, setShowGrid] = useState<boolean | null>(null);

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
        setSections(allSections);

        // Let component render after state populates
        setShowGrid(sectionParam ? false : true);
      } else {
        // Only set to true if we definitively lack a user
        if (userId === '') {
          setShowGrid(true);
        }
      }
    };

    loadContent();
    window.addEventListener('storage-update', loadContent);
    return () => window.removeEventListener('storage-update', loadContent);
  }, [userId]);

  useEffect(() => {
    setSelectedId(sectionParam);
  }, [sectionParam]);

  const selectedSection = useMemo(() => {
    if (!selectedId) return null;
    if (fromSupersetParam) {
      return sections.find((s) => s.id === selectedId && s.sourceSetId === fromSupersetParam);
    }
    return sections.find((s) => s.id === selectedId);
  }, [sections, selectedId, fromSupersetParam]);

  const handleBackFromSection = () => {
    if (fromSupersetParam) {
      navigate(`/superset/${fromSupersetParam}`);
      return;
    }
    if (userId) setActiveSetId(null, userId);
    setSelectedId(null);
    setShowGrid(true);
    navigate('/reading');
  };

  if (showGrid === null && sectionParam) return null;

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
            title={selectedSection ? selectedSection.title : 'Reading Lounge'}
            meta={
              selectedSection
                ? `${selectedSection.mode.toUpperCase()} • ${selectedSection.sourceSupersetId ? 'SUPERSET' : 'Section'}`
                : 'Explore stories and conversations'
            }
            actions={
              <div className="flex items-center gap-3">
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
            actions={<HelpButton feature="reading" />}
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
        ) : showGrid ? (
          <ModuleEntryGrid
            contentType="reading"
            title="Reading Lounge"
            subtitle="Explore stories and conversations"
            onSelect={(set) => {
              if (set.readingSections && set.readingSections.length > 0) {
                const sectionId = set.readingSections[0].id;
                navigate(
                  `/reading?section=${encodeURIComponent(sectionId)}&fromSuperset=${encodeURIComponent(set.id)}`,
                );
              }
            }}
          />
        ) : null}
      </div>
    </StandardAppShell>
  );
};

export default ReadingPage;
