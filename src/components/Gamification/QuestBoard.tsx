import React, { useEffect, useState } from 'react';
import { Target, CheckCircle2, Circle } from 'lucide-react';
import { getGamificationState } from '../../lib/gamification';
import type { GamificationState } from '../../lib/gamification';
import { supabase } from '../../lib/auth';
import { clsx } from 'clsx';

const QuestBoard: React.FC = () => {
    const [userId, setUserId] = useState<string | undefined>();
    const [state, setState] = useState<GamificationState | null>(null);

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            const uid = data.user?.id;
            setUserId(uid);
            if (uid) {
                setState(getGamificationState(uid));
            }
        });
    }, []);

    useEffect(() => {
        const handleUpdate = () => {
            if (userId) setState(getGamificationState(userId));
        };
        window.addEventListener('gamification-update', handleUpdate);
        return () => window.removeEventListener('gamification-update', handleUpdate);
    }, [userId]);

    if (!state) return null;

    const quests = state.dailyQuests.quests;
    if (!quests || quests.length === 0) return null;

    const completedCount = quests.filter(q => q.completed).length;
    const allDone = completedCount === quests.length;

    return (
        <div className="bg-gradient-to-br from-accent/5 to-info/5 border border-accent/20 rounded-2xl p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Target className="text-accent" size={20} />
                    <h3 className="font-bold text-text-primary">Daily Quests</h3>
                </div>
                <span className="text-xs font-mono text-accent bg-accent-muted px-2 py-0.5 rounded border border-accent-border">
                    {completedCount}/{quests.length} Done
                </span>
            </div>

            <div className="space-y-3">
                {quests.map(quest => (
                    <div key={quest.id} className={clsx(
                        "group relative p-3 rounded-xl border transition-all",
                        quest.completed
                            ? "bg-success-muted border-success-border"
                            : "bg-bg-base/50 border-border-subtle hover:bg-bg-elevated"
                    )}>
                        <div className="flex justify-between items-center mb-2">
                            <span className={clsx(
                                "text-sm font-medium transition-colors",
                                quest.completed ? "text-success line-through decoration-success/50" : "text-text-secondary"
                            )}>
                                {quest.description}
                            </span>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold text-warning">+{quest.xpReward} XP</span>
                                {quest.completed ? (
                                    <CheckCircle2 size={16} className="text-success" />
                                ) : (
                                    <Circle size={16} className="text-text-disabled" />
                                )}
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="h-1.5 w-full bg-bg-base rounded-full overflow-hidden">
                            <div
                                className={clsx(
                                    "h-full rounded-full transition-all duration-500",
                                    quest.completed ? "bg-success" : "bg-accent"
                                )}
                                style={{ width: `${(quest.current / quest.target) * 100}%` }}
                            />
                        </div>
                        <div className="mt-1 flex justify-between text-[10px] text-text-muted font-mono">
                            <span>Progress</span>
                            <span>{quest.current} / {quest.target}</span>
                        </div>
                    </div>
                ))}
            </div>

            {allDone && (
                <div className="mt-4 p-2 text-center text-xs font-bold text-success bg-success-muted rounded-lg animate-pulse border border-success-border">
                    🎉 ALL QUESTS COMPLETE! BONUS UNLOCKED!
                </div>
            )}
        </div>
    );
};

export default QuestBoard;
