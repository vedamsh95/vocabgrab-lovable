import React from 'react';

export const EditorialSection: React.FC = () => {
    return (
        <section className="py-32 bg-ink-800 text-parchment-50 relative border-t border-parchment-100/5">
            <div className="container mx-auto px-6">

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">

                    {/* Large Editorial Image */}
                    <div className="md:col-span-7 relative group">
                        <div className="overflow-hidden aspect-[4/3] md:aspect-[3/4] relative z-0 border border-parchment-100/10">
                            <img
                                src="https://picsum.photos/id/1076/800/1200"
                                alt="Architectural detail"
                                className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000 scale-105 group-hover:scale-100"
                            />
                            {/* Overlay gradient */}
                            <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-transparent"></div>
                        </div>

                        {/* Floating text over image */}
                        <div className="absolute bottom-10 left-10 z-10 max-w-sm hidden md:block">
                            <p className="font-sans text-sm text-parchment-200/80 leading-relaxed font-light backdrop-blur-sm bg-ink-900/40 p-6 border-l border-gold">
                                "To have another language is to possess a second soul."
                                <span className="block mt-2 text-clay italic">— Charlemagne</span>
                            </p>
                        </div>
                    </div>

                    {/* Text Content - overlapping the grid */}
                    <div className="md:col-span-6 md:-ml-20 relative z-10 pt-10 md:pt-0">
                        <div className="bg-ink-900/90 backdrop-blur-md p-8 md:p-16 border border-parchment-100/10 shadow-2xl">
                            <h2 className="font-display text-4xl md:text-6xl mb-8 leading-tight">
                                Not just words. <br />
                                <span className="text-gold italic">Worlds.</span>
                            </h2>

                            <div className="space-y-6 font-sans text-parchment-200/70 font-light text-lg">
                                <p>
                                    Most language apps treat communication as a math problem: Input vocabulary, output sentence. We view it as an art form.
                                </p>
                                <p>
                                    Our kinetic interface adapts to the rhythm of your target language. From the fluid strokes of Arabic to the structured elegance of Kanji, you don't just read the language—you feel its cadence.
                                </p>

                                <ul className="pt-6 space-y-4">
                                    {[
                                        'Native audio soundscapes',
                                        'Contextual cultural histories',
                                        'Idiom deconstruction'
                                    ].map((item, i) => (
                                        <li key={i} className="flex items-center space-x-4">
                                            <div className="w-1.5 h-1.5 rounded-full bg-clay"></div>
                                            <span className="tracking-wide text-parchment-100">{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};
