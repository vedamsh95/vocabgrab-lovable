import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Mic, BookOpen, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';

interface RoleplayWalkieTalkieViewProps {
    isRecording: boolean;
    isProcessing: boolean;
    onStartRecording: () => void;
    onStopRecording: () => void;
    personaName: string;
    personaImage?: string; // URL or component? sticking to simple for now
    lastFeedback?: string; // The "HUD" message
    sentiment?: 'positive' | 'neutral' | 'negative' | 'stress';
    children?: React.ReactNode; // The content for the Bottom Sheet (Lessons)
}

export const RoleplayWalkieTalkieView: React.FC<RoleplayWalkieTalkieViewProps> = ({
    isRecording,
    isProcessing,
    onStartRecording,
    onStopRecording,
    personaName,
    lastFeedback,
    sentiment = 'neutral',
    children
}) => {
    const [isSheetOpen, setIsSheetOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const controls = useAnimation();

    // Haptic feedback simulation (will hook up real haptics later)
    const triggerHaptic = () => {
        if (navigator.vibrate) navigator.vibrate(50);
    };

    const handleDragEnd = (_: any, info: any) => {
        if (info.offset.y < -100) {
            setIsSheetOpen(true);
            controls.start({ y: 0 });
        } else if (info.offset.y > 100) {
            setIsSheetOpen(false);
            controls.start({ y: 'calc(100% - 60px)' });
        } else {
            // Snap back
            controls.start(isSheetOpen ? { y: 0 } : { y: 'calc(100% - 60px)' });
        }
    };

    // Color states based on sentiment/mode
    const getBgColor = () => {
        switch (sentiment) {
            case 'stress': return 'bg-red-950/30';
            case 'positive': return 'bg-emerald-950/30';
            case 'negative': return 'bg-amber-950/30';
            default: return 'bg-slate-950/30';
        }
    };

    return (
        <div className={clsx("relative w-full h-full overflow-hidden flex flex-col", getBgColor())} ref={containerRef}>

            {/* 1. HUD Area (Top) */}
            <div className="absolute top-0 left-0 right-0 z-20 p-4 pt-safe flex flex-col items-center pointer-events-none">
                <AnimatePresence>
                    {lastFeedback && (
                        <motion.div
                            initial={{ y: -50, opacity: 0, scale: 0.9 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            className="bg-black/60 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-full shadow-xl flex items-center gap-2 max-w-[90%]"
                        >
                            <Sparkles size={14} className="text-yellow-400" />
                            <span className="text-sm font-medium truncate">{lastFeedback}</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* 2. Persona / Visualization Area (Center) */}
            <div className="flex-1 flex flex-col items-center justify-center p-8 z-10">
                {/* Sonic Ripple / Avatar */}
                <div className="relative">
                    {/* Ripples when recording */}
                    {isRecording && (
                        <>
                            <motion.div
                                animate={{ scale: [1, 2], opacity: [0.5, 0] }}
                                transition={{ repeat: Infinity, duration: 1.5 }}
                                className="absolute inset-0 bg-primary/30 rounded-full z-0"
                            />
                            <motion.div
                                animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
                                transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
                                className="absolute inset-0 bg-primary/20 rounded-full z-0"
                            />
                        </>
                    )}

                    <div className="w-48 h-48 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border-4 border-white/5 shadow-2xl flex items-center justify-center relative z-10 overflow-hidden">
                        {/* Placeholder generic persona avatar */}
                        <div className="absolute inset-0 bg-[url('https://api.dicebear.com/7.x/micah/svg?seed=Felix')] bg-cover opacity-80" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <span className="relative z-20 text-2xl font-bold text-white tracking-widest uppercase drop-shadow-md">
                            {personaName.substring(0, 2)}
                        </span>
                    </div>
                </div>

                <h2 className="mt-6 text-2xl font-bold text-white/90 tracking-wide">{personaName}</h2>
                <p className="text-white/50 text-sm font-mono mt-1">
                    {isProcessing ? "Thinking..." : isRecording ? "Listening..." : "Hold button to speak"}
                </p>
            </div>

            {/* 3. Interaction Area (Bottom) */}
            <div className="pb-safe w-full flex flex-col items-center justify-end z-20 mb-[80px]"> {/* mb-80px to clear the floating sheet handle */}

                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onPointerDown={() => { triggerHaptic(); onStartRecording(); }}
                    onPointerUp={onStopRecording}
                    onPointerLeave={onStopRecording} // Safety cancel if drag out
                    disabled={isProcessing}
                    className={clsx(
                        "w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 border-4",
                        isRecording
                            ? "bg-red-500 border-red-400 shadow-red-500/50 scale-110"
                            : isProcessing
                                ? "bg-slate-700 border-slate-600 animate-pulse cursor-wait"
                                : "bg-white text-black border-white/50 shadow-white/20 hover:scale-105"
                    )}
                >
                    {isProcessing ? (
                        <div className="w-8 h-8 border-4 border-white/20 border-t-white/80 rounded-full animate-spin" />
                    ) : (
                        <Mic size={40} className={isRecording ? "text-white animate-pulse" : "text-black"} />
                    )}
                </motion.button>
            </div>

            {/* 4. Bottom Sheet (Lessons/Intel) */}
            <motion.div
                initial={{ y: "calc(100% - 60px)" }} // Initially only show handle
                animate={controls}
                drag="y"
                dragConstraints={{ top: 0, bottom: 0 }} // We control movement via sticky zones
                dragElastic={0.2}
                onDragEnd={handleDragEnd}
                className="absolute inset-x-0 bottom-0 h-[85vh] bg-bg-surface border-t border-white/10 rounded-t-3xl shadow-2xl z-40 flex flex-col"
            >
                {/* Handle Area */}
                <div
                    className="h-14 shrink-0 flex items-center justify-center cursor-grab active:cursor-grabbing border-b border-white/5 bg-white/5 backdrop-blur-sm rounded-t-3xl"
                    onClick={() => {
                        setIsSheetOpen(!isSheetOpen);
                        controls.start(isSheetOpen ? { y: 'calc(100% - 60px)' } : { y: 0 });
                    }}
                >
                    <div className="w-12 h-1.5 bg-white/20 rounded-full" />
                    <span className="absolute right-6 text-xs font-bold uppercase tracking-wider text-white/40 flex items-center gap-1">
                        <BookOpen size={12} />
                        Intel
                    </span>
                </div>

                {/* Content Area */}
                <div className="flex-1 overflow-y-auto p-4 bg-bg-base/50">
                    {children}
                </div>
            </motion.div>

            {/* Backdrop for sheet */}
            <AnimatePresence>
                {isSheetOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => {
                            setIsSheetOpen(false);
                            controls.start({ y: 'calc(100% - 60px)' });
                        }}
                        className="absolute inset-0 bg-black/50 z-30 backdrop-blur-sm"
                    />
                )}
            </AnimatePresence>

        </div>
    );
};
