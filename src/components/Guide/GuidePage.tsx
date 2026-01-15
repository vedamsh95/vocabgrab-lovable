
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Upload, Dumbbell, Layers, Save, ArrowRight, Sparkles, Settings } from 'lucide-react';
import { PageLayout } from '../Layout/PageLayout';
import { PageHeader } from '../Layout/PageHeader';

const GuidePage: React.FC = () => {
    return (
        <PageLayout variant="centered">
            <PageHeader
                title="Welcome to LangApp"
                subtitle="Platform Guide"
                showLogo
            />

            <div className="max-w-5xl mx-auto py-8">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <p className="text-xl text-text-muted leading-relaxed">
                        A completely open, AI-powered language learning platform where <strong className="text-text-primary">you</strong> control the content.
                    </p>
                </div>

                <div className="space-y-16">
                    {/* Step 0: Setup & Dashboard */}
                    <section className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-info/20 text-info flex items-center justify-center mb-4">
                                <Dumbbell size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">1. Smart Dashboard</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Your personal command center. We've redesigned it to be smarter and more efficient.
                            </p>
                            <ul className="space-y-3 text-text-secondary text-sm">
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-info mt-2"></span>
                                    <div>
                                        <strong>Smart Focus Tile</strong>: The large tile in the center. It intelligently suggests your next move (e.g., "Review" if you haven't practiced in 3 days).
                                    </div>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-info mt-2"></span>
                                    <div>
                                        <strong>Stats Slider</strong>: Tracks your Streak, XP, and Words Learned. It auto-plays, or you can swipe through it.
                                    </div>
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-info mt-2"></span>
                                    <div>
                                        <strong>Quick Actions</strong>: Click the <span className="inline-block p-0.5 bg-white/10 rounded"><Settings size={10} className="inline" /></span> icon to customize which shortcuts appear on your dashboard.
                                    </div>
                                </li>
                            </ul>
                        </div>
                        <div className="flex-1 glass-panel p-6 rounded-2xl border border-border-default bg-gradient-to-br from-indigo-900/20 to-bg-surface">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="px-2 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] text-text-muted font-mono uppercase tracking-wider">
                                    AI Recommended
                                </div>
                            </div>
                            <div className="text-xl font-bold text-text-primary mb-1">Time to Review</div>
                            <div className="text-sm text-text-muted mb-4">It's been 3 days. Keep the memory fresh!</div>
                            <div className="w-full h-10 bg-info rounded-lg opacity-50"></div>
                        </div>
                    </section>

                    {/* Step 1: AI Generator */}
                    <section className="flex flex-col md:flex-row-reverse gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-accent/20 text-accent flex items-center justify-center mb-4">
                                <Sparkles size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">2. AI Generator</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Create custom study sets instantly using Google Gemini.
                            </p>
                            <ul className="space-y-2 text-text-secondary text-sm">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>Get a Key</strong>: Get a free API key from Google AI Studio.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>Choose Mode</strong>: Select "Vocabulary" for words or "Reading" for stories.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>Enter Topic</strong>: Be specific (e.g., "Ordering Coffee in Paris").</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>Generate</strong>: The AI builds a complete lesson for you!</li>
                            </ul>
                        </div>
                        <div className="flex-1 glass-panel p-6 rounded-2xl border border-border-default bg-gradient-to-br from-purple-900/20 to-bg-surface">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                                    <Sparkles size={16} className="text-accent" />
                                </div>
                                <div className="text-sm text-text-primary font-bold">AI Generator</div>
                            </div>
                            <div className="space-y-3">
                                <div className="h-2 w-3/4 bg-white/10 rounded-full"></div>
                                <div className="h-2 w-1/2 bg-white/10 rounded-full"></div>
                                <div className="h-20 w-full bg-white/5 rounded-xl border border-white/5 mt-4"></div>
                            </div>
                        </div>
                    </section>

                    {/* Step 2: Import */}
                    <section className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-primary/20 text-primary flex items-center justify-center mb-4">
                                <Upload size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">3. Import JSON</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Prefer ChatGPT? You can still import manually.
                            </p>
                            <ul className="space-y-2 text-text-secondary text-sm">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Go to <strong>Import JSON</strong>.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Copy the <strong>System Prompt</strong>.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Paste it into ChatGPT.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary"></span> Paste the result back here.</li>
                            </ul>
                        </div>
                        <div className="flex-1 glass-panel p-6 rounded-2xl border border-border-default bg-gradient-to-br from-slate-900 to-slate-800">
                            <div className="font-mono text-xs text-primary mb-2">// Example JSON Output</div>
                            <pre className="text-xs text-text-muted overflow-hidden">
                                {`{
  "title": "German Basics",
  "vocabulary": [
    { "word": "Hallo", "translation": "Hello" }
  ]
}`}
                            </pre>
                        </div>
                    </section>

                    {/* Step 3: Library & Sorting */}
                    <section className="flex flex-col md:flex-row-reverse gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
                                <Layers size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">4. Library Management</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Keep your study sets organized with advanced tools.
                            </p>
                            <ul className="space-y-2 text-text-secondary text-sm">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span> <strong>Smart Sort</strong>: Automatically groups sets by language and usage.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span> <strong>Filtering</strong>: Use the dropdowns to filter by Language or Difficulty.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-cyan-500"></span> <strong>Export/Restore</strong>: Always backup your data using the Export buttons!</li>
                            </ul>
                        </div>
                        <div className="flex-1 glass-panel p-6 rounded-2xl border border-border-default">
                            <div className="flex gap-2 mb-4">
                                <div className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-text-muted">All Languages</div>
                                <div className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-primary">✨ Smart Sort</div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="h-24 rounded-xl bg-white/5 border border-white/5"></div>
                                <div className="h-24 rounded-xl bg-white/5 border border-white/5"></div>
                            </div>
                        </div>
                    </section>

                    {/* Step 4: Practice */}
                    <section className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-warning/20 text-warning flex items-center justify-center mb-4">
                                <Dumbbell size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">5. Practice Arena</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Test your knowledge with auto-generated exercises.
                            </p>
                            <ul className="space-y-2 text-text-secondary text-sm">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-warning"></span> <strong>Fill in the Blanks</strong>: Type the missing word.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-warning"></span> <strong>Multiple Choice</strong>: Select the correct translation.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-warning"></span> <strong>Smart Feedback</strong>: Get instant validation.</li>
                            </ul>
                        </div>
                        <div className="flex-1 glass-panel p-6 rounded-2xl border border-border-default">
                            <div className="text-sm text-text-secondary mb-3">I have a ___ cat.</div>
                            <div className="flex gap-2">
                                <span className="px-3 py-1 rounded-full bg-warning/20 text-warning border border-warning/50">small</span>
                                <span className="px-3 py-1 rounded-full bg-white/5 text-text-muted">blue</span>
                            </div>
                        </div>
                    </section>

                    {/* Step 5: Reading Lounge */}
                    <section className="flex flex-col md:flex-row-reverse gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
                                <BookOpen size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">6. Reading Lounge</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Immerse yourself in stories and conversations.
                            </p>
                            <ul className="space-y-2 text-text-secondary text-sm">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>Karaoke Mode</strong>: Listen and read along.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>Smart Analysis</strong>: Click any sentence for a grammar breakdown.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-accent"></span> <strong>X-Ray Mode</strong>: Color-code sentence structures.</li>
                            </ul>
                        </div>
                        <div className="flex-1 glass-panel p-6 rounded-2xl border border-border-default">
                            <div className="text-lg text-text-secondary leading-relaxed">
                                <span className="bg-accent/20 text-white px-1 rounded">Der alte Mann</span> saß auf der Bank.
                            </div>
                            <div className="mt-4 p-3 rounded-lg bg-black/40 text-xs text-text-muted">
                                <span className="text-accent font-bold">Subject</span> • The old man
                            </div>
                        </div>
                    </section>

                    {/* Step 6: Backup */}
                    <section className="flex flex-col md:flex-row gap-8 items-center">
                        <div className="flex-1">
                            <div className="w-12 h-12 rounded-xl bg-slate-700 text-slate-300 flex items-center justify-center mb-4">
                                <Save size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-text-primary mb-3">7. Backup Your Data</h2>
                            <p className="text-text-muted leading-relaxed mb-4">
                                Your data lives in your browser. To keep it safe:
                            </p>
                            <ul className="space-y-2 text-text-secondary text-sm">
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Go to <strong>Library</strong>.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Click <strong>Export All</strong> to download a backup file.</li>
                                <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span> Use <strong>Restore</strong> to load it back anytime.</li>
                            </ul>
                        </div>
                    </section>

                    <div className="pt-12 text-center">
                        <Link to="/dashboard" className="btn-primary px-8 py-4 text-lg inline-flex items-center gap-3">
                            Start Learning <ArrowRight />
                        </Link>
                    </div>
                </div>
            </div>
        </PageLayout>
    );
};

export default GuidePage;
