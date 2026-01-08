import React, { useEffect, useState } from 'react';
import { Target, CheckCircle2, Circle } from 'lucide-react';
import { getGamificationState } from '../../lib/gamification';
import { clsx } from 'clsx';

const QuestBoard: React.FC = () => {
    const [state, setState] = useState(getGamificationState());

    useEffect(() => {
        const handleUpdate = () => setState(getGamificationState());
        window.addEventListener('gamification-update', handleUpdate);
        return () => window.removeEventListener('gamification-update', handleUpdate);
    }, []);

    const quests = state.dailyQuests.quests;
    if (!quests || quests.length === 0) return null;

    const completedCount = quests.filter(q => q.completed).length;
    const allDone = completedCount === quests.length;

    return (
        <div className="bg-gradient-to-br from-indigo-900/10 to-blue-900/10 border border-indigo-500/20 rounded-2xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Target className="text-indigo-400" size={20} />
                    <h3 className="font-bold text-white">Daily Quests</h3>
                </div>
                <span className="text-xs font-mono text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                    {completedCount}/{quests.length} Done
                </span>
            </div>

            <div className="space-y-3">
                {quests.map(quest => (
                    <div key={quest.id} className={clsx(
                        "group relative p-3 rounded-xl border transition-all",
                        quest.completed
                            ? "bg-emerald-500/10 border-emerald-500/30"
                            : "bg-black/20 border-white/5 hover:bg-black/30"
                    )}>
                        <div className="flex justify-between items-center mb-2">
                            <span className={clsx(
                                "text-sm font-medium transition-colors",
                                quest.completed ? "text-emerald-300 line-through decoration-emerald-500/50" : "text-slate-300"
                            )}>
                                {quest.description}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold text-yellow-500">+{quest.xpReward} XP</span>
                                {quest.completed ? (
                                    <CheckCircle2 size={16} className="text-emerald-400" />
                                ) : (
                                    <Circle size={16} className="text-slate-600" />
                                )}
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-1.5 w-full bg-black/40 rounded-full overflow-hidden">
                            <div
                                className={clsx(
                                    "h-full rounded-full transition-all duration-500",
                                    quest.completed ? "bg-emerald-500" : "bg-indigo-500"
                                )}
                                style={{ width: `${(quest.current / quest.target) * 100}%` }}
                            />
                        </div>
                        <div className="mt-1 flex justify-between text-[10px] text-slate-500 font-mono">
                            <span>Progress</span>
                            <span>{quest.current} / {quest.target}</span>
                        </div>
                    </div>
                ))}
            </div>

            {allDone && (
                <div className="mt-4 p-2 text-center text-xs font-bold text-emerald-400 bg-emerald-500/10 rounded-lg animate-pulse border border-emerald-500/20">
                    🎉 ALL QUESTS COMPLETE! BONUS UNLOCKED!
                </div>
            )}
        </div>
    );
};

export default QuestBoard;
