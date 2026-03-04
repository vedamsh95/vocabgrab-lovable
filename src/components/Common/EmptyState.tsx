import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Upload, ArrowRight, Layout } from 'lucide-react';
import { AppButton } from './AppButton';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: React.ElementType;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'Nothing here yet...',
  message = 'You need a study set to start using this feature.',
  icon: Icon = Layout,
}) => {
  const navigate = useNavigate();
  const handleGenerateWithAi = () => navigate('/import?mode=ai');
  const handleImportJson = () => navigate('/import?mode=json');
  const handleReturnToDashboard = () => navigate('/dashboard');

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
          <AppButton
            onClick={handleGenerateWithAi}
            className="w-full py-4 text-lg group"
            variant="primary"
          >
            <Sparkles size={20} />
            Generate with AI
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </AppButton>

          <AppButton onClick={handleImportJson} className="w-full py-3" variant="secondary">
            <Upload size={18} />
            Import JSON
          </AppButton>

          <AppButton onClick={handleReturnToDashboard} className="text-sm mt-2" variant="ghost">
            Return to Dashboard
          </AppButton>
        </div>
      </motion.div>
    </div>
  );
};

export default EmptyState;
