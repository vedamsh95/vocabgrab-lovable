import React, { useEffect, useRef, useState } from 'react';

const FEATURES_DATA = [
    {
        id: "import_studio",
        title: "Import Studio",
        desc: "Turn the real world into your curriculum. Search any topic—from 'Ordering coffee in Paris' to 'Debating philosophy in Tokyo'—and watch it instantly shatter into tailored vocabulary, reading, and roleplay modules."
    },
    {
        id: "vocabulary_studio",
        title: "Vocabulary Studio",
        desc: "A living matrix of language. Switch instantly between idioms and grammar rules. See words flip into context, translating not just the meaning, but the cultural weight behind every phrase."
    },
    {
        id: "reading",
        title: "Reading Breakdown",
        desc: "Don't just read words—understand their architecture. Watch complex native sentences lift off the page and break apart into intuitive, color-coded grammatical structures."
    },
    {
        id: "cheat_codes",
        title: "Cheat Codes",
        desc: "Unlock the underlying logic of a language. Swipe through a sleek deck of 'grammar hacks' and mnemonic devices that shortcut your path to fluency. Memorization replaced by mechanics."
    },
    {
        id: "immersion",
        title: "Immersion & Tone",
        desc: "Language is contextual. Adjust the 'Tone Dial' to see how the exact same sentiment morphs from casual street slang to extremely formal business etiquette in real-time."
    },
    {
        id: "roleplay_arena",
        title: "Roleplay Arena",
        desc: "Speak directly with our pulsing, intelligent voice engine. Stumble, make mistakes, and watch as it dynamically strikes through errors and weaves in the correct phrasing without breaking conversation flow."
    }
];

// --- Micro-App 1: Import Studio ---
const ImportStudioVisual = ({ isActive }: { isActive: boolean }) => {
    const [step, setStep] = useState(0);

    useEffect(() => {
        if (!isActive) {
            setStep(0);
            return;
        }
        const t1 = setTimeout(() => setStep(1), 2000); // finish typing
        const t2 = setTimeout(() => setStep(2), 2800); // shatter into grid
        return () => { clearTimeout(t1); clearTimeout(t2); };
    }, [isActive]);

    return (
        <div className="relative w-full h-full flex items-center justify-center p-8">
            {step < 2 ? (
                <div className={`transition-all duration-700 ease-out flex items-center bg-white border border-almond-200 px-6 py-4 rounded-full shadow-lg ${step === 1 ? 'scale-105 opacity-0' : 'scale-100 opacity-100'}`}>
                    <svg className="w-5 h-5 text-emerald-500 mr-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    {isActive && (
                        <div className="overflow-hidden whitespace-nowrap border-r-2 border-emerald-500 animate-typing pr-2 text-ink-900 font-sans font-medium tracking-wide">
                            Ordering coffee in Paris...
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-4 w-full max-w-md animate-fade-in-up">
                    {['Vocab Core', 'Reading Path', 'Grammar Hacks', 'Roleplay Sim'].map((module, i) => (
                        <div key={i} className="bg-white border border-almond-200 rounded-xl p-6 flex flex-col items-center justify-center aspect-square transform hover:scale-105 transition-transform duration-300 shadow-md" style={{ animationDelay: `${i * 0.1}s` }}>
                            <div className="w-10 h-10 rounded-full bg-emerald-50 mb-4 flex items-center justify-center">
                                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                            </div>
                            <span className="font-sans text-sm font-bold text-ink-800">{module}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

// --- Micro-App 2: Vocabulary Studio ---
const VocabularyVisual = ({ isActive }: { isActive: boolean }) => {
    const [lang, setLang] = useState('ES');
    const [isAnimating, setIsAnimating] = useState(false);

    useEffect(() => {
        if (!isActive) {
            setLang('ES');
            setIsAnimating(false);
        }
    }, [isActive]);

    const data: Record<string, { word: string, trans: string, ex: string, hack: string }[]> = {
        'ES': [
            { word: 'Sobremesa', trans: 'Table talk', ex: 'La sobremesa duró horas.', hack: 'Sobre (over) + Mesa (table)' },
            { word: 'Madrugar', trans: 'To wake up early', ex: 'Me gusta madrugar.', hack: 'Madruga (dawn)' }
        ],
        'FR': [
            { word: 'Flâner', trans: 'To wander aimlessly', ex: 'Flâner dans Paris.', hack: 'Think: Floating' },
            { word: 'Dépaysement', trans: 'Change of scenery', ex: 'Un vrai dépaysement.', hack: 'De (un) + Pays (country)' }
        ],
        'JP': [
            { word: 'Tsundoku', trans: 'Buying books, not reading', ex: '積ん読が増える', hack: 'Tsun (pile) + Doku (read)' },
            { word: 'Komorebi', trans: 'Sunlight through trees', ex: '木漏れ日が綺麗', hack: 'Ko (tree) + More (leak) + Bi (sun)' }
        ]
    };

    const handleLangChange = (newLang: string) => {
        if (lang === newLang || isAnimating) return;
        setIsAnimating(true);
        setTimeout(() => {
            setLang(newLang);
            setIsAnimating(false);
        }, 400);
    };

    return (
        <div className="w-full max-w-lg flex flex-col items-center p-6 perspective-1000">
            <div className="flex space-x-2 mb-8 bg-white p-1.5 rounded-full border border-almond-200 shadow-sm">
                {['ES', 'FR', 'JP'].map(l => (
                    <button key={l} onClick={() => handleLangChange(l)} className={`px-6 py-2 rounded-full font-sans text-xs font-bold transition-colors duration-300 ${lang === l ? 'bg-emerald-500 text-white' : 'text-ink-500 hover:text-ink-900'}`}>
                        {l}
                    </button>
                ))}
            </div>

            <div className="w-full flex flex-col space-y-3">
                {data[lang].map((row, i) => (
                    <div key={`${lang}-${i}`} className={`grid grid-cols-4 gap-4 bg-white rounded-xl shadow-sm p-4 border-l-4 border-emerald-500 transition-all duration-500 transform-style-3d ${isAnimating ? '[transform:rotateX(90deg)] opacity-0' : '[transform:rotateX(0deg)] opacity-100'}`} style={{ transitionDelay: `${i * 100}ms` }}>
                        <div className="font-display font-bold text-ink-900 text-lg">{row.word}</div>
                        <div className="font-sans text-sm text-ink-600 font-medium flex items-center">{row.trans}</div>
                        <div className="font-sans text-xs italic text-ink-500 col-span-2 flex items-center justify-between group relative cursor-pointer">
                            <span>{row.ex}</span>
                            <span className="w-5 h-5 bg-emerald-50 text-emerald-600 flex items-center justify-center rounded-full text-[10px] font-bold">?</span>

                            <div className="absolute right-0 bottom-full mb-2 w-48 bg-ink-900 rounded-lg p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 shadow-xl">
                                <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-1">Memory Hack</p>
                                <p className="text-xs text-white">{row.hack}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

// --- Micro-App 3: Reading Breakdown ---
const ReadingVisual = ({ isActive }: { isActive: boolean }) => {
    const [breakdown, setBreakdown] = useState(false);

    useEffect(() => {
        if (!isActive) {
            setBreakdown(false);
            return;
        }
        const timer = setTimeout(() => setBreakdown(true), 1000);
        return () => clearTimeout(timer);
    }, [isActive]);

    return (
        <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl border border-almond-200 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>

            <p className={`font-display text-2xl text-ink-300 leading-relaxed transition-all duration-700 ${breakdown ? 'opacity-30 blur-[2px]' : 'opacity-100 text-ink-800'}`}>
                L'apprentissage des langues est une porte vers de nouveaux mondes. <br /><br />
            </p>

            <div className={`mt-4 relative transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)] ${breakdown ? 'scale-110 -translate-y-8' : 'scale-100'}`}>
                {!breakdown ? (
                    <span className="font-display text-2xl text-ink-900 leading-relaxed font-bold">
                        La femme boit le café chaud.
                    </span>
                ) : (
                    <div className="flex flex-wrap gap-3 font-sans text-xl mt-8 font-bold">
                        <div className="relative group/pill">
                            <span className="bg-azure/10 text-azure px-3 py-1.5 rounded-lg cursor-pointer transition-colors hover:bg-azure hover:text-white">La femme</span>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/pill:opacity-100 transition-opacity whitespace-nowrap bg-ink-900 text-white rounded-md text-[10px] font-sans uppercase font-bold px-3 py-2 shadow-lg pointer-events-none">Subject (Noun Phrase)</div>
                        </div>

                        <div className="relative group/pill">
                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-lg cursor-pointer transition-colors hover:bg-emerald-500 hover:text-white">boit</span>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/pill:opacity-100 transition-opacity whitespace-nowrap bg-ink-900 text-white rounded-md text-[10px] font-sans uppercase font-bold px-3 py-2 shadow-lg pointer-events-none">Verb (Present, 3rd Person)</div>
                        </div>

                        <div className="relative group/pill">
                            <span className="bg-clay/10 text-clay px-3 py-1.5 rounded-lg cursor-pointer transition-colors hover:bg-clay hover:text-white">le café chaud</span>
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/pill:opacity-100 transition-opacity whitespace-nowrap bg-ink-900 text-white rounded-md text-[10px] font-sans uppercase font-bold px-3 py-2 shadow-lg pointer-events-none">Object (Noun + Adj)</div>
                        </div>
                        <span className="text-ink-900 mt-1.5">.</span>
                    </div>
                )}
            </div>
        </div>
    );
};

// --- Micro-App 4: Cheat Codes ---
const CheatCodesVisual = ({ isActive }: { isActive: boolean }) => {
    const hacks = [
        { title: "El vs. La (Spanish)", code: "Words ending in L-O-N-E-R-S are mostly masculine. Words ending in D-I-O-N-Z-A are feminine.", icon: "🇪🇸" },
        { title: "Der, Die, Das (German)", code: "Nouns ending in -ung, -keit, -schaft, -tät, -ik are always feminine (Die).", icon: "🇩🇪" },
        { title: "Te-Form (Japanese)", code: "U, Tsu, Ru -> Tte. Nu, Bu, Mu -> Nde. Ku -> Ite. Gu -> Ide.", icon: "🇯🇵" },
    ];

    const [cards, setCards] = useState([0, 1, 2]);
    const [animatingCard, setAnimatingCard] = useState<number | null>(null);

    const swipe = () => {
        if (animatingCard !== null) return;
        setAnimatingCard(cards[0]);
        setTimeout(() => {
            setCards(prev => [...prev.slice(1), prev[0]]);
            setAnimatingCard(null);
        }, 500);
    };

    useEffect(() => {
        if (!isActive) {
            // Only reset if not already reset to avoid infinite loop
            setCards(prev => {
                if (prev.length === 3 && prev[0] === 0 && prev[1] === 1 && prev[2] === 2) return prev;
                return [0, 1, 2];
            });
            setAnimatingCard(prev => prev === null ? prev : null);
            return;
        }
        const interval = setInterval(swipe, 3500);
        return () => clearInterval(interval);
    }, [isActive]); // Removed cards and animatingCard from dependencies as they are handled by functional updates or don't need to trigger re-setup

    return (
        <div className="relative w-72 h-80 flex items-center justify-center perspective-1000">
            {cards.map((dataIndex, visualStackIndex) => {
                const isTop = visualStackIndex === 0;
                const hack = hacks[dataIndex];
                const isAnimatingOut = animatingCard === dataIndex;

                const zIndex = 30 - visualStackIndex * 10;
                const scale = 1 - visualStackIndex * 0.05;
                const translateY = visualStackIndex * 15;

                return (
                    <div
                        key={dataIndex}
                        className={`absolute w-full h-full bg-white rounded-2xl border border-almond-200 p-6 flex flex-col justify-between shadow-[0_20px_40px_rgba(0,0,0,0.08)] transition-all duration-500 cursor-pointer ${isAnimatingOut ? 'animate-swipe-out' : ''}`}
                        style={{
                            zIndex,
                            transform: isAnimatingOut ? '' : `translateY(${translateY}px) scale(${scale})`,
                            opacity: 1 - visualStackIndex * 0.2
                        }}
                        onClick={isTop ? swipe : undefined}
                    >
                        <div className="flex justify-between items-start">
                            <span className="text-3xl">{hack.icon}</span>
                            <div className="bg-emerald-100 p-2 rounded-full">
                                <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                            </div>
                        </div>
                        <div>
                            <h4 className="font-display font-bold text-xl text-ink-900 mb-3">{hack.title}</h4>
                            <p className="font-sans text-sm text-ink-600 font-medium leading-relaxed">{hack.code}</p>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

// --- Micro-App 5: Immersion & Tone ---
const ImmersionVisual = ({ isActive }: { isActive: boolean }) => {
    const [tone, setTone] = useState(50);

    useEffect(() => {
        if (!isActive) {
            setTone(50);
        }
    }, [isActive]);

    const getMessage = (val: number) => {
        if (val < 30) return "Hey, what's up? Long time no see!";
        if (val < 70) return "Hello, how are you doing today?";
        return "Greetings. I trust this message finds you well.";
    };

    const getToneLabel = (val: number) => {
        if (val < 30) return "Casual / Street";
        if (val < 70) return "Standard / Polite";
        return "Ultra Formal / Business";
    };

    return (
        <div className="w-full max-w-sm flex flex-col items-center bg-white rounded-3xl shadow-xl overflow-hidden border border-almond-200">
            <div className="w-full bg-almond-50 p-6 mb-1 h-64 flex flex-col justify-end space-y-4">

                {/* Incoming Message */}
                <div className="flex self-start">
                    <div className="w-8 h-8 rounded-full bg-almond-200 flex-shrink-0 mr-3 overflow-hidden shadow-inner">
                        <img src="https://picsum.photos/id/64/100/100" className="w-full h-full object-cover" alt="Avatar" />
                    </div>
                    <div className="bg-white text-ink-800 border border-almond-200 p-3 rounded-2xl rounded-tl-none font-sans font-medium text-sm max-w-[80%] shadow-sm">
                        Are we still meeting at the cafe later?
                    </div>
                </div>

                {/* Dynamic Outgoing Message */}
                <div className="flex self-end items-end transition-all duration-300">
                    <div className="bg-emerald-500 text-white p-3 rounded-2xl rounded-tr-none font-sans font-medium text-sm max-w-[80%] shadow-md">
                        {getMessage(tone)}
                    </div>
                </div>
            </div>

            {/* Tone Dial Control */}
            <div className="w-full bg-white p-6 flex flex-col items-center">
                <div className="flex justify-between w-full mb-4 text-[10px] font-sans uppercase font-bold text-ink-500">
                    <span>Casual</span>
                    <span className="text-emerald-600">{getToneLabel(tone)}</span>
                    <span>Formal</span>
                </div>
                <input
                    type="range"
                    min="0"
                    max="100"
                    value={tone}
                    onChange={(e) => setTone(parseInt(e.target.value))}
                    className="w-full"
                />
            </div>
        </div>
    );
};

// --- Micro-App 6: Roleplay Arena ---
const RoleplayVisual = ({ isActive }: { isActive: boolean }) => {
    const [step, setStep] = useState(0);

    useEffect(() => {
        if (!isActive) {
            setStep(0);
            return;
        }
        const timers = [
            setTimeout(() => setStep(1), 1000),
            setTimeout(() => setStep(2), 2500),
            setTimeout(() => setStep(3), 4000)
        ];
        return () => timers.forEach(clearTimeout);
    }, [isActive]);

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center p-8">

            {/* AI Orb */}
            <div className="relative w-24 h-24 mb-16 flex items-center justify-center">
                <div className={`absolute inset-0 rounded-full border border-emerald-500/40 ${step === 0 ? 'animate-ping opacity-50' : 'opacity-20'}`}></div>
                <div className={`absolute inset-2 rounded-full bg-emerald-100 ${step === 0 ? 'animate-pulse' : ''}`}></div>
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-400 to-emerald-600 shadow-[0_0_20px_rgba(16,185,129,0.5)]"></div>
            </div>

            {/* Transcription Area */}
            <div className="w-full max-w-sm text-center font-display text-2xl h-32 relative">
                {step >= 1 && (
                    <p className="text-ink-500 text-sm font-sans font-bold mb-6 bg-white inline-block px-4 py-1.5 rounded-full border border-almond-200 shadow-sm">"¿Cuántos años tienes?"</p>
                )}

                {step >= 2 && (
                    <div className="text-ink-900 font-bold transition-all duration-500">
                        Yo <span className={`transition-all duration-500 ${step >= 3 ? 'line-through text-clay/60 mr-2' : ''}`}>soy</span>
                        {step >= 3 && (
                            <span className="text-emerald-500 animate-fade-in-up inline-block">tengo</span>
                        )}
                        {' '}veinte años.
                    </div>
                )}

                {/* Confidence Badge */}
                {step >= 3 && (
                    <div className="absolute -right-4 top-10 bg-emerald-50 border border-emerald-200 text-emerald-700 font-sans text-[10px] uppercase font-bold px-3 py-1 rounded-full shadow-sm animate-fade-in-up">
                        +1 Confidence
                    </div>
                )}
            </div>
        </div>
    );
};


// --- Main Section Component ---
export const FeaturesSection: React.FC = () => {
    const [activeIndex, setActiveIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);

    const VISUALIZERS = [
        ImportStudioVisual,
        VocabularyVisual,
        ReadingVisual,
        CheatCodesVisual,
        ImmersionVisual,
        RoleplayVisual
    ];

    useEffect(() => {
        const handleScroll = () => {
            if (!containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            // Calculate how far into the section we are (inverted because top becomes negative as we scroll down)
            const scrollOffset = -rect.top;

            // Calculate index: divide scroll amount by viewport height
            // We clamp it between 0 and length-1
            let newIndex = Math.floor(scrollOffset / window.innerHeight);
            newIndex = Math.max(0, Math.min(FEATURES_DATA.length - 1, newIndex));

            setActiveIndex(newIndex);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        // Initial check
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        // 1. Container Dimensioning: 600vh height
        <section id="features" ref={containerRef} style={{ height: `${FEATURES_DATA.length * 100}vh` }} className="relative bg-almond-50">

            {/* 2. Sticky Wrapper: Locks the UI to the screen */}
            <div className="sticky top-0 h-screen w-full flex flex-col md:flex-row overflow-hidden">

                {/* 3. Left Side: Cross-Fading Visualizer Canvas */}
                <div className="w-full md:w-1/2 h-[50vh] md:h-screen bg-almond-100 border-r border-almond-200 relative flex items-center justify-center z-10">
                    {/* Subtle background noise/gradient */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.03)_0%,transparent_70%)] pointer-events-none z-0"></div>

                    <div className="relative w-full h-full flex items-center justify-center">
                        {VISUALIZERS.map((Component, i) => (
                            <div
                                key={i}
                                className={`absolute inset-0 transition-opacity duration-700 ease-in-out flex items-center justify-center ${activeIndex === i
                                    ? 'opacity-100 pointer-events-auto z-10'
                                    : 'opacity-0 pointer-events-none z-0'
                                    }`}
                            >
                                <Component isActive={activeIndex === i} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* 4. Right Side: The Translated Text Carousel */}
                <div className="w-full md:w-1/2 h-[50vh] md:h-screen relative overflow-hidden bg-almond-50">
                    <div
                        className="w-full transition-transform duration-1000 ease-[cubic-bezier(0.645,0.045,0.355,1)]"
                        style={{
                            height: `${FEATURES_DATA.length * 100}%`,
                            transform: `translateY(-${(activeIndex * 100) / FEATURES_DATA.length}%)`
                        }}
                    >
                        {FEATURES_DATA.map((feat, i) => (
                            <div
                                key={feat.id}
                                className="w-full flex flex-col justify-center px-8 md:px-16 lg:px-24 border-b md:border-b-0 border-almond-200/50"
                                style={{ height: `${100 / FEATURES_DATA.length}%` }}
                            >
                                <div className="max-w-xl">
                                    <div className="flex items-center space-x-4 mb-6">
                                        <span className={`font-sans text-sm font-bold border-2 rounded-full w-8 h-8 flex items-center justify-center bg-white transition-colors duration-500 ${activeIndex === i ? 'text-emerald-500 border-emerald-200' : 'text-ink-400 border-ink-200'}`}>
                                            0{i + 1}
                                        </span>
                                        <div className={`h-[2px] w-12 transition-colors duration-500 ${activeIndex === i ? 'bg-emerald-500' : 'bg-ink-200'}`}></div>
                                    </div>
                                    <h2 className="font-display text-4xl md:text-5xl lg:text-6xl text-ink-900 mb-6 leading-tight font-bold">
                                        {feat.title}
                                    </h2>
                                    <p className="font-sans text-ink-600 text-lg lg:text-xl font-medium leading-relaxed">
                                        {feat.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </section>
    );
};
