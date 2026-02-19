import React, { useState, useEffect } from 'react';
import { Hero } from './Hero';
import { FeaturesSection } from './FeaturesSection';
import { PricingSection } from './PricingSection';
import { Footer } from './Footer';
import { Logo } from '../Common/Logo';

const LandingPage: React.FC = () => {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <div className="bg-almond-50 min-h-screen font-sans text-ink-900">
            {/* Navigation (Sticky) */}
            <nav className={`fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-sm border-b border-almond-200/50' : 'bg-transparent'}`}>

                {/* Left: Spacer (hidden on desktop) */}
                <div className="hidden md:block w-32"></div>

                {/* Center: VocabGrab Logo (Larger) */}
                <div className="flex items-center gap-2 md:absolute md:left-1/2 md:-translate-x-1/2">
                    <Logo iconClassName="w-8 h-8 md:w-16 md:h-16" textClassName="text-xl md:text-3xl" />
                </div>

                {/* Right: Navigation Links & CTA */}
                <div className="flex items-center space-x-6 ml-auto">
                    <button
                        onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                        className="hidden md:block font-sans text-sm font-semibold text-ink-700 hover:text-emerald-500 transition-colors"
                    >
                        Features
                    </button>
                    <button className="hidden md:block font-sans text-sm font-semibold text-ink-700 hover:text-emerald-500 transition-colors">
                        Pricing
                    </button>
                    <a href="/login" className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-full font-sans text-sm font-bold shadow-lg shadow-emerald-500/20 transform hover:-translate-y-0.5 transition-all duration-300">
                        Start Free
                    </a>
                </div>
            </nav>

            <main>
                <Hero />
                <FeaturesSection />
                <PricingSection />
            </main>

            <Footer />
        </div>
    );
};

export default LandingPage;
