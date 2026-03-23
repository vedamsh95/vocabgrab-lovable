import React, { useEffect } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { Volume2, X, Brain, Cpu, MessageCircle, AlertTriangle, BookOpen } from 'lucide-react';
import { useTTS } from '../../hooks/useTTS';
import type { VocabItem } from '../../types/schema';

interface WordConstellationProps {
  word: VocabItem;
  targetLanguage: string;
  onClose: () => void;
}

export const WordConstellation: React.FC<WordConstellationProps> = ({ word, targetLanguage, onClose }) => {
  const { speak } = useTTS();

  useEffect(() => {
    // Lock body scroll
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const handleSpeak = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    speak(word.word, targetLanguage);
  };

  // Node Variants for staggered floating animation
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 },
    },
    exit: { opacity: 0, transition: { duration: 0.3 } },
  };

  const nodeVariants: Variants = {
    hidden: { opacity: 0, scale: 0.8, y: 20 },
    visible: { 
      opacity: 1, 
      scale: 1, 
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" }
    },
  };

  // Path drawing variants
  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: { 
      pathLength: 1, 
      opacity: 0.5,
      transition: { duration: 1.5, ease: "easeInOut" }
    }
  };

  // SVG Coordinates setup omitted (using viewBox directly)

  return (
    <AnimatePresence>
      <motion.div
        initial="hidden"
        animate="visible"
        exit="exit"
        variants={containerVariants}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-bg-base/90 text-text-primary p-4"
        style={{ backdropFilter: 'blur(20px)' }}
      >
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-4 rounded-full bg-bg-elevated/50 hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-all z-50 backdrop-blur-md border border-border-default/50 shadow-lg"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Constellation Canvas wrapper */}
        <div className="relative w-full h-full max-w-6xl max-h-[900px]">
          
          <svg viewBox="0 0 1000 800" className="w-full h-full preserve-3d" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="gradient-primary" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.8" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="gradient-accent" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.8" />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Connecting Lines - Curved Bezier Paths */}
            {/* Core to Top (Meaning) */}
            <motion.path d="M500,400 Q550,250 500,150" fill="none" stroke="url(#gradient-primary)" strokeWidth="3" strokeDasharray="6 6" variants={pathVariants} />
            
            {/* Core to Bottom Right (Anchor - Example) */}
            {word.exampleSentence && (
              <motion.path d="M500,400 Q650,450 780,550" fill="none" stroke="url(#gradient-primary)" strokeWidth="2" variants={pathVariants} />
            )}

            {/* Core to Left (Structure / Forms) */}
            {word.coreForms && word.coreForms.length > 0 && (
              <motion.path d="M500,400 Q350,300 180,350" fill="none" stroke="url(#gradient-accent)" strokeWidth="2" variants={pathVariants} />
            )}

            {/* Core to Right (Collocations) */}
            {word.collocations && word.collocations.length > 0 && (
              <motion.path d="M500,400 Q700,300 820,350" fill="none" stroke="url(#gradient-primary)" strokeWidth="2" variants={pathVariants} />
            )}

            {/* Core to Bottom Left (Context Clash) */}
            {word.contextClash && (
              <motion.path d="M500,400 Q400,550 250,600" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="10 5" strokeLinecap="round" variants={pathVariants} />
            )}

            {/* --- Nodes (ForeignObjects) --- */}

            {/* 1. Core Node */}
            <foreignObject x="350" y="320" width="300" height="160" className="overflow-visible">
              <motion.div variants={nodeVariants} animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="flex flex-col items-center justify-center h-full">
                <div onClick={(e) => handleSpeak(e)} className="group cursor-pointer relative flex flex-col items-center justify-center p-8 rounded-[3rem] bg-bg-surface/80 backdrop-blur-md border-2 border-primary/30 shadow-[0_0_40px_rgba(var(--primary-rgb),0.2)] hover:shadow-[0_0_60px_rgba(var(--primary-rgb),0.4)] transition-all">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/50 to-accent/50 rounded-[3rem] blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                  <h1 className="relative text-4xl md:text-5xl font-black text-primary mb-2 tracking-tight text-center">
                    {word.word}
                  </h1>
                  {word.pronunciation && (
                    <span className="relative font-mono text-sm text-primary-light/80 bg-primary/10 px-3 py-1 rounded-full">
                      /{word.pronunciation}/
                    </span>
                  )}
                  {word.partOfSpeech && (
                    <span className="absolute -top-3 -right-3 bg-bg-elevated border border-border-default text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full text-text-secondary shadow-sm">
                      {word.partOfSpeech}
                    </span>
                  )}
                  <button className="absolute -bottom-4 bg-primary text-white p-3 rounded-full shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all">
                    <Volume2 className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            </foreignObject>

            {/* 2. Top Node (Meaning Component) */}
            <foreignObject x="350" y="50" width="300" height="100" className="overflow-visible">
              <motion.div variants={nodeVariants} className="flex flex-col items-center h-full justify-center text-center">
                <Brain size={20} className="text-accent mb-2 opacity-50" />
                <h2 className="text-2xl font-bold text-text-primary bg-bg-elevated/80 backdrop-blur-md px-6 py-3 rounded-2xl border border-border-default shadow-lg">
                  {word.translation}
                </h2>
              </motion.div>
            </foreignObject>

            {/* 3. Right Orbit (Collocations) */}
            {word.collocations && word.collocations.length > 0 && (
              <foreignObject x="680" y="250" width="300" height="200" className="overflow-visible">
                <motion.div variants={nodeVariants} className="p-5 rounded-3xl bg-bg-surface/60 backdrop-blur-xl border border-primary/20 shadow-xl flex flex-col gap-3">
                  <div className="flex items-center gap-2 mb-2 text-primary">
                    <MessageCircle size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Native Chunks</span>
                  </div>
                  {word.collocations.map((col, idx) => (
                    <div key={idx} className="bg-bg-elevated px-4 py-2.5 rounded-xl border border-border-default text-sm font-medium">
                      {col}
                    </div>
                  ))}
                </motion.div>
              </foreignObject>
            )}

            {/* 4. Left Orbit (Structure/Core Forms) */}
            {word.coreForms && word.coreForms.length > 0 && (
              <foreignObject x="20" y="250" width="300" height="200" className="overflow-visible">
                <motion.div variants={nodeVariants} className="p-5 rounded-3xl bg-bg-surface/60 backdrop-blur-xl border border-accent/20 shadow-xl flex flex-col gap-3">
                  <div className="flex items-center gap-2 mb-2 text-accent">
                    <Cpu size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Morphology</span>
                  </div>
                  {word.coreForms.map((form, idx) => {
                    const [label, val] = form.includes(':') ? form.split(/:(.*)/s) : [form, ''];
                    return (
                      <div key={idx} className="bg-bg-elevated px-4 py-2 rounded-xl border border-border-default text-sm flex justify-between items-center gap-2">
                        <span className="text-text-muted text-xs font-medium">{label}</span>
                        {val && <span className="font-bold text-text-primary">{val.trim()}</span>}
                      </div>
                    );
                  })}
                </motion.div>
              </foreignObject>
            )}

            {/* 5. Bottom Left (Context Clash) */}
            {word.contextClash && (
              <foreignObject x="100" y="550" width="300" height="200" className="overflow-visible">
                <motion.div variants={nodeVariants} animate={{ rotate: [-1, 1, -1] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }} className="p-5 rounded-3xl bg-amber-500/5 backdrop-blur-xl border border-amber-500/30 shadow-xl flex flex-col gap-2">
                  <div className="flex items-center gap-2 mb-1 text-amber-500">
                    <AlertTriangle size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">Context Clash</span>
                  </div>
                  <div className="bg-bg-elevated px-4 py-3 rounded-xl border border-border-default">
                    <span className="text-xs text-text-muted block mb-1">Versus</span>
                    <span className="font-bold text-lg text-amber-500 line-through decoration-amber-500/50 decoration-2">{word.contextClash.relatedWord}</span>
                    <p className="text-sm text-text-secondary mt-2 leading-snug">
                      {word.contextClash.difference}
                    </p>
                  </div>
                </motion.div>
              </foreignObject>
            )}

            {/* 6. Bottom Right (Anchor / Example) */}
            {word.exampleSentence && (
              <foreignObject x="640" y="520" width="340" height="240" className="overflow-visible">
                <motion.div variants={nodeVariants} className="p-6 rounded-3xl bg-bg-surface/80 backdrop-blur-xl border border-border-default shadow-2xl flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-accent"></div>
                  <div className="flex items-center gap-2 mb-4 text-text-muted">
                    <BookOpen size={16} />
                    <span className="text-xs font-bold uppercase tracking-wider">The Anchor</span>
                  </div>
                  <p className="text-lg md:text-xl font-serif italic leading-relaxed text-text-primary mb-3">
                    "{word.exampleSentence}"
                  </p>
                  {word.exampleTranslation && (
                    <p className="text-sm font-medium text-text-muted">
                      {word.exampleTranslation}
                    </p>
                  )}
                </motion.div>
              </foreignObject>
            )}

          </svg>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default WordConstellation;
