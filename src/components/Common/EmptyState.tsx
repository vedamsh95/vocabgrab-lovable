import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Upload, ArrowRight, Layout } from 'lucide-react';

interface EmptyStateProps {
    title?: string;
    message?: string;
    icon?: React.ElementType;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    title = "Nothing here yet...",
    message = "You need a study set to start using this feature.",
    icon: Icon = Layout
}) => {
    const navigate = useNavigate();

    return (
        <div className="h-full w-full flex flex-col items-center justify-center p-8 text-center">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="max-w-md w-full bg-[#0a0c14]/50 border border-white/10 rounded-3xl p-8 backdrop-blur-xl flex flex-col items-center gap-6"
            >
                <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-slate-500 mb-2">
                    <Icon size={40} />
                </div>

                <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-white">{title}</h3>
                    <p className="text-slate-400">{message}</p>
                </div>

                <div className="flex flex-col w-full gap-3 mt-4">
                    <button
                        onClick={() => navigate('/import?mode=ai')}
                        className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 group"
                    >
                        <Sparkles size={20} />
                        Generate with AI
                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button
                        onClick={() => navigate('/import?mode=json')}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                    >
                        <Upload size={18} />
                        Import JSON
                    </button>

                    <button onClick={() => navigate('/dashboard')} className="text-slate-500 hover:text-slate-300 text-sm mt-2 transition-colors">
                        Return to Dashboard
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default EmptyState;
