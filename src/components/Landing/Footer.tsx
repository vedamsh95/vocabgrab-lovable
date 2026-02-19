import React from 'react';

export const Footer: React.FC = () => {
    return (
        <footer className="bg-almond-50 pt-32 pb-12 relative overflow-hidden">
            {/* Background large text */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center pointer-events-none opacity-[0.02] select-none text-ink-900">
                <h2 className="font-sans text-[15vw] font-extrabold whitespace-nowrap leading-none tracking-tighter">VOCABGRAB</h2>
            </div>

            <div className="container mx-auto px-6 relative z-10 text-center flex flex-col items-center">
                <h2 className="font-display text-4xl md:text-5xl font-bold text-ink-900 mb-8">
                    Ready to cross the border?
                </h2>

                <button className="bg-emerald-500 text-white px-10 py-5 rounded-full font-sans text-lg font-bold shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 hover:-translate-y-1 transition-all duration-300 mb-20 animate-breathe flex items-center gap-2">
                    Start Your Free Trial
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                </button>

                <div className="w-full flex flex-col md:flex-row justify-between items-center border-t border-almond-200 pt-8 mt-12">
                    <div className="font-sans text-2xl tracking-tight text-ink-900 mb-4 md:mb-0">
                        <span className="font-extrabold text-ink-900">Vocab</span>
                        <span className="font-light text-emerald-600">Grab</span>
                    </div>

                    <div className="flex space-x-8 font-sans text-xs uppercase font-bold tracking-widest text-ink-500">
                        <a href="#" className="hover:text-emerald-500 transition-colors">Manifesto</a>
                        <a href="#" className="hover:text-emerald-500 transition-colors">Journeys</a>
                        <a href="#" className="hover:text-emerald-500 transition-colors">Origins</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
