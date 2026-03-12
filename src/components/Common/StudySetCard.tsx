import React from 'react';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudOff,
  List,
  BookOpen,
  Brain,
  GraduationCap,
  Layers,
  Play,
  Edit2,
  Trash2,
  Share2,
  CheckSquare,
  Square,
} from 'lucide-react';
import { clsx } from 'clsx';
import type { StudySet } from '../../types/schema';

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
  return (
    <motion.div
      layoutId={set.id}
      className={clsx(
        'glass-card p-4 relative group cursor-pointer border-2 transition-all flex flex-col h-full',
        isActive
          ? 'border-primary/50 bg-primary/5'
          : 'border-transparent hover:border-border-default',
        isSelected ? 'ring-2 ring-info/50 bg-info/5' : '',
      )}
      onClick={() => onActivate(set.id)}
    >
      {/* Selection Checkbox */}
      {showSelection && (
        <div className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(set.id);
            }}
            className="text-text-muted hover:text-info transition-colors"
          >
            {isSelected ? <CheckSquare size={18} className="text-info" /> : <Square size={18} />}
          </button>
        </div>
      )}

      <div className="flex justify-between items-start mb-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-teal-500/20 flex items-center justify-center text-primary text-xs font-bold relative">
          {set.targetLanguage.substring(0, 2).toUpperCase()}
          {onToggleSync &&
            (set.isSynced ? (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSync(set.id, false);
                }}
                className="absolute -bottom-1 -right-1 bg-bg-base rounded-full p-1 shadow-sm hover:scale-110 transition-transform z-20"
                title="Synced to Cloud (Click to Desync)"
              >
                <Cloud size={14} className="text-primary" />
              </button>
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSync(set.id, true);
                }}
                className="absolute -bottom-1 -right-1 bg-bg-base rounded-full p-1 shadow-sm hover:scale-110 transition-transform z-20"
                title="Local Only (Click to Sync)"
              >
                <CloudOff size={14} className="text-text-muted hover:text-primary" />
              </button>
            ))}
        </div>
        {isActive && (
          <div className="flex items-center gap-1 text-[10px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
            Active
          </div>
        )}
      </div>

      <h3 className="text-sm font-bold text-text-primary mb-1 line-clamp-2 leading-tight min-h-[2.5em]">
        {set.title}
      </h3>

      {/* Metadata Tags */}
      <div className="flex flex-wrap gap-1 mb-3">
        {set.difficulty && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-bg-elevated text-text-muted border border-border-subtle">
            {set.difficulty}
          </span>
        )}
        {set.vocabulary.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info border border-info/20 flex items-center gap-1">
            <List size={8} /> Vocab
          </span>
        )}
        {set.readingSections && set.readingSections.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/10 text-accent border border-accent/20 flex items-center gap-1">
            <BookOpen size={8} /> Read
          </span>
        )}
        {set.grammarLessons && set.grammarLessons.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center gap-1">
            <Brain size={8} /> Cheat Codes
          </span>
        )}
        {set.blueprints && set.blueprints.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
            <GraduationCap size={8} /> Blueprints
          </span>
        )}
        {set.childSetIds && set.childSetIds.length > 0 && (
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-info/10 text-info border border-info/20 flex items-center gap-1">
            <Layers size={8} /> Collection
          </span>
        )}
      </div>

      {showActions && (
        <div className="mt-auto pt-3 border-t border-border-subtle flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStudy(set);
            }}
            className="flex-1 py-1.5 rounded-md bg-bg-elevated hover:bg-bg-elevated-hover text-text-primary text-xs font-medium transition-colors flex items-center justify-center gap-1"
          >
            <Play size={10} /> Study
          </button>
          {onRename && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRename(set);
              }}
              className="p-1.5 rounded-md hover:bg-bg-elevated-hover text-text-muted hover:text-text-primary transition-colors"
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
              className="p-1.5 rounded-md hover:bg-error/20 text-text-muted hover:text-error transition-colors"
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
              className="p-1.5 rounded-md hover:bg-primary/20 text-text-muted hover:text-primary transition-colors"
              title="Create Smart Sheet"
            >
              <Share2 size={12} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
};
