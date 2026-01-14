import { motion } from 'framer-motion';
import { Bot, User, Activity } from 'lucide-react';
import clsx from 'clsx';

interface MessageFeedback {
    sentiment_score?: number;
    director_feedback?: string;
    suggestions?: string[];
}

interface Message {
    role: 'user' | 'model';
    text: string;
    feedback?: MessageFeedback;
}

interface AnimatedMessageProps {
    message: Message;
    isLast: boolean;
}

export const AnimatedMessage: React.FC<AnimatedMessageProps> = ({ message, isLast }) => {
    const isUser = message.role === 'user';

    // Determine sentiment color
    const getSentimentColor = (score?: number) => {
        if (score === undefined) return 'border-white/10 shadow-emerald-500/0'; // Default
        if (score < -2) return 'border-red-500/50 shadow-red-500/20'; // High Tension
        if (score > 2) return 'border-emerald-500/50 shadow-emerald-500/20'; // Positive
        return 'border-blue-400/30 shadow-blue-400/10'; // Neutral
    };

    const sentimentColor = !isUser ? getSentimentColor(message.feedback?.sentiment_score) : '';

    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={clsx(
                "flex flex-col relative group max-w-[90%] xl:max-w-[75%]",
                isUser ? "ml-auto items-end" : "mr-auto items-start"
            )}
        >
            <div className={clsx(
                "flex gap-3",
                isUser ? "flex-row-reverse" : "flex-row"
            )}>
                {/* Avatar */}
                <div className={clsx(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-2",
                    isUser ? "bg-indigo-500/20 text-indigo-300" : "bg-emerald-500/20 text-emerald-400"
                )}>
                    {isUser ? <User size={14} /> : <Bot size={14} />}
                </div>

                {/* Message Bubble */}
                <div className="flex flex-col gap-2">
                    <div className={clsx(
                        "p-4 rounded-3xl backdrop-blur-md transition-all duration-500 relative overflow-hidden",
                        isUser
                            ? "bg-indigo-500/10 text-white rounded-tr-sm border border-indigo-500/20"
                            : `bg-[#0f111a]/60 text-slate-200 rounded-tl-sm border ${sentimentColor} shadow-lg`
                    )}>
                        {/* Living Border Pulse (AI Only) */}
                        {!isUser && (
                            <motion.div
                                className={clsx(
                                    "absolute inset-0 opacity-20",
                                    message.feedback?.sentiment_score && message.feedback.sentiment_score < -2 ? "bg-red-500" : "bg-emerald-500"
                                )}
                                animate={{
                                    opacity: [0, 0.1, 0]
                                }}
                                transition={{
                                    duration: 3,
                                    repeat: Infinity,
                                    ease: "easeInOut"
                                }}
                            />
                        )}

                        <p className="relative z-10 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
                            {message.text}
                        </p>
                    </div>

                    {/* Holographic Feedback (Floating) */}
                    {!isUser && message.feedback?.director_feedback && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 }}
                            className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-wider text-amber-500/80 bg-black/40 px-3 py-1.5 rounded-full border border-amber-500/20 ml-2 w-fit backdrop-blur-sm hover:bg-black/60 transition-colors cursor-help"
                        >
                            <Activity size={10} />
                            <span>Director Note</span>
                            <div className="absolute left-full ml-2 w-48 bg-black/90 border border-amber-500/30 p-3 rounded-xl text-xs text-amber-200 normal-case tracking-normal opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                                {message.feedback.director_feedback}
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};
