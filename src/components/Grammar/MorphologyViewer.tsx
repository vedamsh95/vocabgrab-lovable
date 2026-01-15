import React from 'react';
import { clsx } from 'clsx';
import type { MorphologySegment } from '../../types/schema';

interface MorphologyViewerProps {
    segments: MorphologySegment[];
    className?: string;
}

const MorphologyViewer: React.FC<MorphologyViewerProps> = ({ segments, className }) => {
    if (!segments || segments.length === 0) return null;

    return (
        <div className={clsx("flex flex-wrap gap-1 items-end", className)}>
            {segments.map((seg, i) => (
                <div key={i} className="flex flex-col items-center group cursor-help">
                    <span className={clsx(
                        "px-2 py-1 rounded-t-md text-sm font-bold border-t border-l border-r border-border-subtle transition-colors min-w-[2rem] text-center",
                        seg.type === 'root' ? "bg-primary/20 text-primary group-hover:bg-primary/30" :
                            seg.type === 'prefix' ? "bg-accent/20 text-accent group-hover:bg-accent/30" :
                                seg.type === 'suffix' ? "bg-info/20 text-info group-hover:bg-info/30" :
                                    "bg-bg-elevated text-text-muted"
                    )}>
                        {seg.segment}
                    </span>
                    <span className="px-1 py-0.5 text-[10px] uppercase tracking-wider text-text-muted group-hover:text-text-secondary font-mono bg-bg-surface rounded-b-md w-full text-center border-b border-l border-r border-border-subtle transition-colors">
                        {seg.gloss}
                    </span>
                </div>
            ))}
        </div>
    );
};

export default MorphologyViewer;
