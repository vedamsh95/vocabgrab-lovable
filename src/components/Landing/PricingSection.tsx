import React from 'react';

export const PricingSection: React.FC = () => {
    const plans = [
        {
            name: "VocabGrab Basic",
            price: "Free",
            period: "forever",
            desc: "Start your journey with essential tools for daily language acquisition.",
            features: [
                "20 AI Generations / mo",
                "30 Roleplay Turns / mo",
                "5 Scenarios & Reports",
                "5 Prosody Analysis",
                "Basic Vocabulary Studio"
            ],
            buttonText: "Start Learning Free",
            highlighted: false
        },
        {
            name: "VocabGrab Pro",
            price: "$19",
            period: "/ month",
            desc: "For the dedicated learner. 10x capacity for deep immersion and faster fluency.",
            features: [
                "200 AI Generations / mo",
                "300 Roleplay Turns / mo",
                "50 Scenarios & Reports",
                "50 Prosody Analysis",
                "Privacy-First AI Processing",
                "Priority Support"
            ],
            buttonText: "Upgrade to Pro",
            highlighted: true
        }
    ];

    return (
        <section className="py-32 bg-almond-100 text-ink-900 relative border-t border-almond-200 overflow-hidden">
            <div className="absolute top-0 right-0 w-full md:w-1/2 h-full bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.05)_0%,transparent_50%)] pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-20">
                    <div className="flex items-center justify-center space-x-4 mb-6">
                        <div className="w-12 h-[2px] bg-emerald-500/30"></div>
                        <span className="font-sans text-xs uppercase font-bold tracking-[0.2em] text-emerald-600">
                            Clear Pricing
                        </span>
                        <div className="w-12 h-[2px] bg-emerald-500/30"></div>
                    </div>
                    <h2 className="font-display !text-[32px] md:!text-[60px] mb-6 leading-tight font-bold text-ink-900">
                        Acquire a <span className="text-emerald-500 italic !text-[32px] md:!text-[60px]">Global Identity</span>.
                    </h2>
                    <p className="font-sans text-ink-600 text-lg font-medium leading-relaxed">
                        Choose the depth of your immersion. Fluency isn't a subscription; it's a commitment to a broader world.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center max-w-4xl mx-auto">
                    {plans.map((plan, i) => (
                        <div
                            key={i}
                            className={`relative bg-white rounded-3xl p-8 md:p-10 transition-all duration-500 ease-out hover:-translate-y-2 ${plan.highlighted
                                ? 'border-2 border-emerald-500 shadow-[0_20px_40px_rgba(16,185,129,0.15)] z-10 md:scale-105'
                                : 'border border-almond-200 shadow-sm hover:shadow-lg z-0'
                                }`}
                        >
                            {plan.highlighted && (
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500 text-white font-sans text-[10px] uppercase tracking-[0.1em] px-4 py-1.5 font-bold rounded-full shadow-md">
                                    Most Popular
                                </div>
                            )}

                            <h3 className="font-display text-2xl font-bold mb-3 text-ink-900">{plan.name}</h3>
                            <p className="font-sans text-ink-500 text-sm h-12 mb-8 font-medium leading-relaxed">{plan.desc}</p>

                            <div className="mb-8 flex items-baseline border-b border-almond-100 pb-8">
                                <span className="font-display text-5xl lg:text-6xl font-bold text-ink-900 mr-2">{plan.price}</span>
                                <span className="font-sans text-sm font-bold text-ink-400 uppercase tracking-[0.1em]">{plan.period}</span>
                            </div>

                            <ul className="space-y-4 mb-10 min-h-[220px]">
                                {plan.features.map((feat, j) => (
                                    <li key={j} className="flex items-start space-x-3 font-sans text-sm text-ink-700 font-medium leading-relaxed">
                                        <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span>{feat}</span>
                                    </li>
                                ))}
                            </ul>

                            <a href="/login" className={`w-full py-4 rounded-xl font-sans font-bold text-sm transition-all duration-300 inline-block text-center ${plan.highlighted
                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600'
                                : 'bg-almond-50 text-ink-700 border border-almond-200 hover:bg-almond-100 hover:text-ink-900'
                                }`}>
                                {plan.buttonText}
                            </a>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
