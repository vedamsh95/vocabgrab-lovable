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
                className="max-w-md w-full bg-bg-base/50 border border-border-default rounded-3xl p-8 backdrop-blur-xl flex flex-col items-center gap-6"
            >
                <div className="w-20 h-20 rounded-full bg-bg-elevated flex items-center justify-center text-text-muted mb-2">
                    {/* @ts-ignore */}
                    <Icon size={40} />
                </div>

                <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-text-primary">{title}</h3>
                    <p className="text-text-muted">{message}</p>
                </div>

                <div className="flex flex-col w-full gap-3 mt-4">
                    <button
                        onClick={() => navigate('/import?mode=ai')}
                        className="btn-primary w-full py-4 text-lg group"
                    >
                        <Sparkles size={20} />
                        Generate with AI
                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>

                    <button
                        onClick={() => navigate('/import?mode=json')}
                        className="btn-secondary w-full py-3"
                    >
                        <Upload size={18} />
                        Import JSON
                    </button>

                    <button onClick={() => navigate('/dashboard')} className="text-text-muted hover:text-text-secondary text-sm mt-2 transition-colors">
                        Return to Dashboard
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default EmptyState;
