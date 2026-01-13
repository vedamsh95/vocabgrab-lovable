
import { forwardRef } from 'react';
import { clsx } from 'clsx';
import { Zap, Brain, Globe, Sparkles, BookOpen, Crown, Lightbulb } from 'lucide-react';


// Define the structure of the data expected by the renderer
export interface InfographicData {
    theme: 'blue' | 'purple' | 'emerald' | 'amber';
    title: string;
    subtitle: string;
    icon?: string; // Lucide icon name
    proTip?: string;
    mainList: {
        term: string;
        definition: string;
        tag?: string; // e.g., 'Noun', 'Verb', or AI generated category
        exampleSentence?: string;
        contextNotes?: string;
    }[];
    footerQuote?: string;
    isAiGenerated: boolean;
}

interface SmartSheetRendererProps {
    data: InfographicData;
    layoutMode: 'compact' | 'detailed';
    size: 'ig' | 'poster' | 'a4';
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

export const SmartSheetRenderer = forwardRef<HTMLDivElement, SmartSheetRendererProps>(({ data, layoutMode, size }, ref) => {

    // Container Dimensions
    const containerClasses = clsx(
        "relative overflow-hidden flex flex-col font-sans text-white mx-auto transition-all duration-300 shadow-2xl",
        {
            'w-[1080px] h-[1350px]': size === 'ig',        // 4:5
            'w-[1080px] h-[1620px]': size === 'poster',    // 2:3
            'w-[1080px] h-[1527px]': size === 'a4'         // 1:1.414 (A4 Ratio)
        }
    );

    // Grid Spacing
    const gridGap = size === 'a4' ? 'gap-1' : (layoutMode === 'detailed' ? 'gap-4' : 'gap-2');

    // Theme Config
    const themes = {
        emerald: {
            bg: 'bg-[#0f111a]', // Dark bg
            accent: 'text-emerald-400',
            border: 'border-emerald-500/30',
            gradient: 'from-emerald-900/40 to-emerald-500/10',
            panel: 'bg-emerald-500/5',
        },
        purple: {
            bg: 'bg-[#0f111a]',
            accent: 'text-purple-400',
            border: 'border-purple-500/30',
            gradient: 'from-purple-900/40 to-purple-500/10',
            panel: 'bg-purple-500/5',
        },
        blue: {
            bg: 'bg-[#0f111a]',
            accent: 'text-blue-400',
            border: 'border-blue-500/30',
            gradient: 'from-blue-900/40 to-blue-500/10',
            panel: 'bg-blue-500/5',
        },
        amber: {
            bg: 'bg-[#0f111a]',
            accent: 'text-amber-400',
            border: 'border-amber-500/30',
            gradient: 'from-amber-900/40 to-amber-500/10',
            panel: 'bg-amber-500/5',
        },
    };

    const t = themes[data.theme] || themes.emerald;
    const HeaderIcon = (data.icon && IconMap[data.icon]) ? IconMap[data.icon] : BookOpen;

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
                    <div className={`inline-flex items-center gap-3 px-4 py-2 rounded-full border ${t.border} ${t.panel} mb-6`}>
                        <HeaderIcon className={`w-6 h-6 ${t.accent}`} />
                        <span className={`text-xl font-bold uppercase tracking-widest ${t.accent}`}>
                            {data.isAiGenerated ? 'AI Cheat Sheet' : 'Vocabulary Set'}
                        </span>
                    </div>
                    <h1 className="text-4xl font-black mb-4 leading-tight">
                        {data.title}
                    </h1>
                    <p className="text-3xl text-slate-400 font-medium max-w-2xl">
                        {data.subtitle}
                    </p>
                </div>

                {/* Brand Logo Watermark (Top Right) */}
                <div className="flex flex-col items-end opacity-80">
                    <div className="flex items-center gap-3 text-3xl font-black tracking-tight">
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center`}>
                            <span className="text-white text-xl">V</span>
                        </div>
                        VocabGrab
                    </div>
                </div>
            </div>

            {/* CONTENT AREA */}
            <div className="flex-1 px-16 py-8 flex flex-col gap-8 relative z-10 overflow-hidden">

                {/* Pro Tip Box (AI Mode Only) */}
                {data.proTip && (
                    <div className={`p-8 rounded-3xl border ${t.border} bg-white/5 backdrop-blur-sm relative overflow-hidden group`}>
                        <div className={`absolute left-0 top-0 bottom-0 w-2 ${t.bg.replace('bg-', 'bg-gradient-to-b from-transparent via-')}${t.accent.replace('text-', '')} to-transparent opacity-50`} />
                        <div className="flex gap-6 items-start">
                            <div className={`p-4 rounded-2xl ${t.panel} ${t.accent}`}>
                                <Lightbulb size={40} strokeWidth={2.5} />
                            </div>
                            <div>
                                <h3 className={`text-2xl font-bold uppercase tracking-wider mb-2 ${t.accent}`}>
                                    Pro Tip
                                </h3>
                                <p className="text-3xl font-medium leading-normal text-slate-100">
                                    {data.proTip}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Main List */}
                <div className={`grid ${layoutMode === 'detailed' ? 'grid-cols-1' : 'grid-cols-1'} ${gridGap}`}>
                    {data.mainList.map((item, idx) => (
                        <div
                            key={idx}
                            className={`flex ${layoutMode === 'detailed' ? 'flex-col items-start gap-4 p-8' : 'items-center justify-between p-6'} rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors relative group`}
                        >
                            {/* Decorative side bar for detailed mode */}
                            {layoutMode === 'detailed' && (
                                <div className={`absolute left-0 top-8 bottom-8 w-1.5 rounded-r-lg ${t.panel.replace('bg-', 'bg-gradient-to-b from-transparent via-')}${t.accent.replace('text-', '')} to-transparent opacity-60`} />
                            )}

                            <div className={`flex items-start gap-6 w-full ${layoutMode === 'detailed' ? '' : 'items-center'}`}>
                                <span className={`text-2xl font-mono opacity-30 w-8 flex-shrink-0 pt-1`}>
                                    {(idx + 1).toString().padStart(2, '0')}
                                </span>
                                <div className="flex-1">
                                    <div className="flex items-baseline justify-between gap-4">
                                        <div className="text-4xl font-bold text-white mb-1">
                                            {item.term}
                                        </div>
                                        {/* In compact mode, def is on the right. In detailed, it's here or below? Let's put definition next to word in detailed for flow */}
                                        {layoutMode === 'detailed' && (
                                            <div className="text-3xl text-slate-300 font-medium text-right">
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
                                            {item.contextNotes && (
                                                <div className="flex items-start gap-2 text-lg text-slate-400">
                                                    <span className={`text-xs uppercase font-bold tracking-widest px-2 py-1 rounded bg-white/5 ${t.accent} mt-1`}>Context</span>
                                                    <span className="leading-relaxed">{item.contextNotes}</span>
                                                </div>
                                            )}
                                            {item.exampleSentence && (
                                                <div className="p-4 rounded-xl bg-black/20 border border-white/5 italic text-2xl text-slate-200 leading-relaxed">
                                                    "{item.exampleSentence}"
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Compact Mode Definition (Right aligned) */}
                            {layoutMode === 'compact' && (
                                <div className="text-3xl text-slate-300 font-medium text-right max-w-[40%]">
                                    {item.definition}
                                </div>
                            )}
                        </div>
                    ))}

                    {/* Overflow warning for compact mode only (Detailed handles pagination upstream) */}
                    {layoutMode === 'compact' && !data.isAiGenerated && data.mainList.length > 8 && (
                        <div className="text-center text-3xl text-slate-500 font-medium italic mt-4">
                            + {data.mainList.length - 8} more terms...
                        </div>
                    )}
                </div>

            </div>

            {/* FOOTER */}
            <div className="p-16 pt-8 flex items-end justify-between relative z-10 opacity-70">
                <div className="max-w-2xl">
                    {data.footerQuote && (
                        <p className="text-2xl italic font-serif text-slate-400 mb-4">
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
