
import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { Zap, Brain, Globe, Sparkles, BookOpen, Crown, Lightbulb } from 'lucide-react';


// Define the structure of the data expected by the renderer
export interface InfographicData {
    theme: 'blue' | 'purple' | 'emerald' | 'amber';
    title: string;
    subtitle: string;
    icon?: string;
    mainList: {
        term: string;
        definition: string;
        tag?: string;
        exampleSentence?: string;
        contextNotes?: string;
        tagsList?: string[];      // New: Grammar Tags
        secondaryNote?: string;   // New: Director's Note
    }[];
    footerQuote?: string;
    sourceType?: 'vocab' | 'blueprint' | 'cheatcode' | 'reading';
}

interface SmartSheetRendererProps {
    data: InfographicData;
    layoutMode: 'compact' | 'detailed';
    size: 'ig' | 'poster' | 'tall';
    startNumber?: number;
}

const IconMap: Record<string, any> = {
    'Brain': Brain,
    'Zap': Zap,
    'Globe': Globe,
    'Sparkles': Sparkles,
    'BookOpen': BookOpen,
    'Crown': Crown,
    'Lightbulb': Lightbulb,
};

export const SmartSheetRenderer = forwardRef<HTMLDivElement, SmartSheetRendererProps>(({ data, layoutMode, size, startNumber = 1 }, ref) => {

    // Container Dimensions
    const containerClasses = clsx(
        "relative overflow-hidden flex flex-col font-sans text-text-primary mx-auto transition-all duration-300 shadow-2xl",
        {
            'w-[1080px] h-[1350px]': size === 'ig',        // 4:5
            'w-[1080px] h-[1620px]': size === 'poster',    // 2:3
            'w-[1080px] h-[2400px]': size === 'tall'       // ~1:2.2 (High Density)
        }
    );

    // Grid Spacing
    const gridGap = size === 'tall' ? 'gap-1' : (layoutMode === 'detailed' ? 'gap-3' : 'gap-2');

    // Theme Config
    const themes = {
        emerald: {
            bg: 'bg-bg-surface', // Adaptive surface
            accent: 'text-primary',
            border: 'border-primary/30',
            gradient: 'from-primary/40 to-primary/10',
            panel: 'bg-primary/5',
        },
        purple: {
            bg: 'bg-bg-surface',
            accent: 'text-accent',
            border: 'border-accent/30',
            gradient: 'from-accent/40 to-accent/10',
            panel: 'bg-accent/5',
        },
        blue: {
            bg: 'bg-bg-surface',
            accent: 'text-info',
            border: 'border-info/30',
            gradient: 'from-info/40 to-info/10',
            panel: 'bg-info/5',
        },
        amber: {
            bg: 'bg-bg-surface',
            accent: 'text-warning',
            border: 'border-warning/30',
            gradient: 'from-warning/40 to-warning/10',
            panel: 'bg-warning/5',
        },
    };

    const t = themes[data.theme] || themes.emerald;
    const HeaderIcon = (data.icon && IconMap[data.icon]) ? IconMap[data.icon] : BookOpen;

    const typeLabel = {
        'vocab': 'Vocabulary Set',
        'blueprint': 'Blueprint Deconstruction',
        'cheatcode': 'Cheat Code Tools',
        'reading': 'Reading Focus'
    }[data.sourceType || 'vocab'];

    return (
        <div
            ref={ref}
            className={`${containerClasses} ${t.bg}`}
            style={{ fontFamily: "'Inter', sans-serif" }} // Ensure font compatibility
        >
            {/* Background Decoration */}
            <div className={`absolute top-0 right-0 w-[800px] h-[800px] bg-gradient-to-bl ${t.gradient} rounded-full blur-[120px] opacity-20 -translate-y-1/2 translate-x-1/2 pointer-events-none`} />
            <div className={`absolute bottom-0 left-0 w-[600px] h-[600px] bg-gradient-to-tr ${t.gradient} rounded-full blur-[100px] opacity-20 translate-y-1/2 -translate-x-1/3 pointer-events-none`} />

            {/* HEADER */}
            <div className="p-16 pb-8 flex items-start justify-between relative z-10">
                <div>
                    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${t.border} ${t.panel} mb-4`}>
                        <HeaderIcon className={`w-4 h-4 ${t.accent}`} />
                        <span className={`text-sm font-bold uppercase tracking-widest ${t.accent}`}>
                            {typeLabel}
                        </span>
                    </div>
                    <h1 className="text-4xl font-black mb-2 leading-tight">
                        {data.title}
                    </h1>
                    <p className="text-xl text-text-muted font-medium max-w-2xl">
                        {data.subtitle}
                    </p>
                </div>

                {/* Brand Logo Watermark (Top Right) */}
                <div className="flex flex-col items-end opacity-80">
                    <div className="flex items-center gap-3 text-3xl font-black tracking-tight">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-info flex items-center justify-center`}>
                            <span className="text-white text-xl">V</span>
                        </div>
                        VocabGrab
                    </div>
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className={`flex-1 flex flex-col gap-4 relative z-10 overflow-hidden px-10 py-6`}>

                {/* Main List */}
                <div className={`grid ${layoutMode === 'detailed' ? 'grid-cols-1' : 'grid-cols-1'} ${gridGap}`}>
                    {data.mainList.map((item, idx) => (
                        <div
                            key={idx}
                            className={`flex ${layoutMode === 'detailed' ? 'flex-col items-start gap-4 p-6' : 'items-center justify-between p-5'} rounded-2xl bg-bg-elevated border border-border-subtle hover:border-border-default transition-colors relative group`}
                        >
                            {/* Decorative side bar for detailed mode */}
                            {layoutMode === 'detailed' && (
                                <div className={`absolute left-0 top-8 bottom-8 w-1.5 rounded-r-lg ${t.panel.replace('bg-', 'bg-gradient-to-b from-transparent via-')}${t.accent.replace('text-', '')} to-transparent opacity-60`} />
                            )}
                            <div className={`flex items-start gap-6 w-full ${layoutMode === 'detailed' ? '' : 'items-center'}`}>
                                <span className={`text-2xl font-mono opacity-30 w-8 flex-shrink-0 pt-1`}>
                                    {(idx + startNumber).toString().padStart(2, '0')}
                                </span>
                                <div className="flex-1">
                                    <div className="flex items-baseline justify-between gap-4">
                                        <div className="text-4xl font-bold text-text-primary mb-1">
                                            {item.term}
                                        </div>
                                        {/* In compact mode, def is on the right. In detailed, it's here or below? Let's put definition next to word in detailed for flow */}
                                        {layoutMode === 'detailed' && (
                                            <div className="text-3xl text-text-secondary font-medium text-right">
                                                {item.definition}
                                            </div>
                                        )}
                                    </div>

                                    {item.tag && (
                                        <div className={`text-lg font-bold uppercase tracking-wider opacity-60 ${t.accent} mb-2`}>
                                            {item.tag}
                                        </div>
                                    )}

                                    {/* Detailed Mode Extras */}
                                    {layoutMode === 'detailed' && (
                                        <div className="mt-4 space-y-3 w-full">
                                            {/* Grammar Tags (Pills) */}
                                            {item.tagsList && item.tagsList.length > 0 && (
                                                <div className="flex flex-wrap gap-2 mb-2">
                                                    {item.tagsList.map((tag, i) => (
                                                        <span key={i} className={`text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-bg-surface border border-border-subtle ${t.accent} opacity-80`}>
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            {item.contextNotes && (
                                                <div className="flex items-start gap-2 text-lg text-text-muted">
                                                    <span className={`text-xs uppercase font-bold tracking-widest px-2 py-1 rounded bg-bg-surface ${t.accent} mt-1`}>Context</span>
                                                    <span className="leading-relaxed">{item.contextNotes}</span>
                                                </div>
                                            )}
                                            {/* Core Logic / Formula */}
                                            {item.exampleSentence && (
                                                <div className="p-4 rounded-xl bg-bg-surface-elevated border border-border-subtle italic text-2xl text-text-primary leading-relaxed">
                                                    "{item.exampleSentence}"
                                                </div>
                                            )}
                                            {/* Director's Note / Nuance */}
                                            {item.secondaryNote && (
                                                <div className="relative mt-2 p-4 bg-[#fff9e6] text-slate-800 rounded-xl shadow-sm -rotate-1">
                                                    <div className="text-[10px] font-bold text-amber-900/40 uppercase tracking-widest mb-1">Director's Note</div>
                                                    <div className="text-lg font-medium font-serif leading-snug">
                                                        "{item.secondaryNote}"
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Compact Mode Definition (Right aligned) */}
                            {layoutMode === 'compact' && (
                                <div className="text-3xl text-text-secondary font-medium text-right max-w-[40%]">
                                    {item.definition}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Overflow warning for compact mode only (Detailed handles pagination upstream) */}
                    {layoutMode === 'compact' && data.mainList.length > 8 && (
                        <div className="text-center text-3xl text-text-muted font-medium italic mt-4">
                            + {data.mainList.length - 8} more terms...
                        </div>
                    )}
                </div>

            </div>

            {/* FOOTER */}
            <div className="p-16 pt-8 flex items-end justify-between relative z-10 opacity-70">
                <div className="max-w-2xl">
                    {data.footerQuote && (
                        <p className="text-2xl italic font-serif text-text-muted mb-4">
                            "{data.footerQuote}"
                        </p>
                    )}
                </div>
                <div className="text-right">
                    <div className="text-2xl font-bold mb-1">Generated by VocabGrab</div>
                    <div className={`text-xl ${t.accent}`}>vocabgrab.app</div>
                </div>
            </div>

        </div>
    );
});

SmartSheetRenderer.displayName = 'SmartSheetRenderer';
