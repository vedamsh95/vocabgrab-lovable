import React from 'react';
import { motion } from 'framer-motion';
import { Cloud, CloudOff, Play, Edit2, Trash2, Share2, CheckSquare, Square } from 'lucide-react';
import type { StudySet } from '../../types/schema';
import { ModuleCard } from './ModuleCard';
import type { ThemeColor } from './ModuleCard';
import { getDifficultyText } from '../../utils/difficulty';
import { useUIStore } from '../../store/useUIStore';

interface StudySetCardProps {
  set: StudySet;
  isActive?: boolean;
  isSelected?: boolean;
  onSelect?: (id: string) => void;
  onActivate: (id: string) => void;
  onStudy: (set: StudySet) => void;
  onRename?: (set: StudySet) => void;
  onDelete?: (id: string) => void;
  onExport?: (set: StudySet) => void;
  onToggleSync?: (id: string, sync: boolean) => void;
  showActions?: boolean;
  showSelection?: boolean;
}

export const StudySetCard: React.FC<StudySetCardProps> = ({
  set,
  isActive,
  isSelected,
  onSelect,
  onActivate,
  onStudy,
  onRename,
  onDelete,
  onExport,
  onToggleSync,
  showActions = true,
  showSelection = true,
}) => {
  const { mobileViewMode } = useUIStore();
  const isSuperset =
    (set as StudySet & { isSuperset?: boolean }).isSuperset === true ||
    (set as any).supersetMeta !== undefined ||
    (set.childSetIds && set.childSetIds.length > 0);

  const tags: string[] = [];
  if (set.difficulty) tags.push(getDifficultyText(set.difficulty));
  if (set.vocabulary && set.vocabulary.length > 0) tags.push(`Vocab`);
  if (set.readingSections && set.readingSections.length > 0) tags.push(`Reading`);
  if (set.grammarLessons && set.grammarLessons.length > 0) tags.push(`Grammar`);
  if (set.blueprints && set.blueprints.length > 0) tags.push(`Roleplay`);
  if (isSuperset) tags.push(`Superset`);

  const theme: ThemeColor = isSuperset ? 'warning' : isActive ? 'accent' : 'primary';

  return (
    <motion.div layoutId={set.id} className="h-full w-full">
      <ModuleCard
        title={set.title}
        themeColor={theme}
        isActive={isActive}
        isSelected={isSelected}
        onClick={() => onActivate(set.id)}
        typeBadge={
          mobileViewMode === 'grid'
            ? undefined
            : isSuperset
              ? isActive
                ? 'Active Superset'
                : 'Superset'
              : isActive
                ? 'Active Set'
                : 'Study Set'
        }
        bottomTags={tags}
        selectionControl={
          showSelection && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(set.id);
              }}
              className="p-1 rounded bg-bg-surface/50 backdrop-blur-md text-text-muted hover:text-white transition-colors shadow-sm border border-white/10"
            >
              {isSelected ? <CheckSquare size={16} className="text-info" /> : <Square size={16} />}
            </button>
          )
        }
        icon={
          <div className="relative flex items-center justify-center w-full h-full font-black text-[10px]">
            {set.targetLanguage.substring(0, 2).toUpperCase()}
          </div>
        }
        topCenterAction={
          onToggleSync && (
            <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20">
              {set.isSynced ? (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSync(set.id, false);
                  }}
                  className="bg-bg-base/90 backdrop-blur-md rounded-full p-2 shadow-xl border border-primary/30 hover:scale-110 transition-transform group/sync"
                  title="Synced to Cloud (Click to Desync)"
                >
                  <Cloud
                    size={18}
                    className="text-primary group-hover/sync:scale-110 transition-transform"
                  />
                </button>
              ) : (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSync(set.id, true);
                  }}
                  className="bg-bg-base/90 backdrop-blur-md rounded-full p-2 shadow-xl border border-border-default hover:scale-110 transition-transform group/sync"
                  title="Local Only (Click to Sync)"
                >
                  <CloudOff
                    size={18}
                    className="text-text-muted group-hover/sync:text-primary transition-colors"
                  />
                </button>
              )}
            </div>
          )
        }
        actionButtons={
          showActions && (
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onStudy(set);
                }}
                className="flex-1 py-1.5 rounded-md bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-border-subtle group/play"
                title="Study Now"
              >
                <Play
                  size={14}
                  fill="currentColor"
                  className="group-hover/play:scale-110 transition-transform"
                />
              </button>
              {onRename && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRename(set);
                  }}
                  className="p-1.5 rounded-md bg-bg-elevated hover:bg-bg-elevated-hover border border-border-subtle text-text-muted hover:text-text-primary transition-colors shrink-0"
                  title="Rename Set"
                >
                  <Edit2 size={12} />
                </button>
              )}
              {onDelete && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(set.id);
                  }}
                  className="p-1.5 rounded-md bg-bg-elevated border border-border-subtle hover:bg-danger/20 text-text-muted hover:text-danger transition-colors shrink-0"
                  title="Delete Set"
                >
                  <Trash2 size={12} />
                </button>
              )}
              {onExport && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onExport(set);
                  }}
                  className="p-1.5 rounded-md bg-bg-elevated border border-border-subtle hover:bg-primary/20 text-text-muted hover:text-primary transition-colors shrink-0"
                  title="Create Smart Sheet"
                >
                  <Share2 size={12} />
                </button>
              )}
            </div>
          )
        }
      />
    </motion.div>
  );
};
