import React, { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { FeaturesSection } from './components/FeaturesSection';
import { PricingSection } from './components/PricingSection';
import { Footer } from './components/Footer';

const App: React.FC = () => {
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
      <nav
        className={`fixed top-0 w-full z-50 px-6 py-4 flex justify-between items-center transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-sm border-b border-almond-200/50' : 'bg-transparent'}`}
      >
        {/* VocabGrab Logo */}
        <div className="font-sans text-xl md:text-2xl tracking-tight text-ink-900 cursor-pointer flex items-center gap-2">
          {/* Custom "Magnet Grab" Icon */}
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex flex-col items-center justify-center shadow-lg shadow-emerald-500/30 text-white relative overflow-hidden group">
            <div className="w-1.5 h-1.5 bg-white rounded-full absolute top-1.5 group-hover:translate-y-1 transition-transform duration-300"></div>
            <svg
              className="w-5 h-5 absolute bottom-0.5 group-hover:-translate-y-1 transition-transform duration-300"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 4l8 8 8-8" />
            </svg>
          </div>
          <div className="flex items-center">
            <span className="font-extrabold text-ink-900">Vocab</span>
            <span className="font-light text-emerald-600">Grab</span>
          </div>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6">
          <button className="hidden md:block font-sans text-sm font-semibold text-ink-700 hover:text-emerald-500 transition-colors">
            Features
          </button>
          <button className="hidden md:block font-sans text-sm font-semibold text-ink-700 hover:text-emerald-500 transition-colors">
            Pricing
          </button>

          {/* High Conversion CTA */}
          <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-5 py-2.5 rounded-full font-sans text-sm font-bold shadow-lg shadow-emerald-500/20 transform hover:-translate-y-0.5 transition-all duration-300">
            Start Free
          </button>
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

export default App;
