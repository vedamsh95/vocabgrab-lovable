import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Layers,
  Pilcrow,
  GraduationCap,
  Activity,
  MessagesSquare,
  X,
  Sun,
  Moon,
  User,
  HelpCircle,
  LogOut,
  Target,
  ScanSearch,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { supabase } from '../../lib/auth';
import { AppButton } from '../Common/AppButton';
import { AppDrawer } from '../Common/AppDrawer';
import { GridViewToggle } from '../Common/GridViewToggle';
import { useUIStore } from '../../store/useUIStore';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface AppDrawerModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

interface DrawerItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const DrawerItem: React.FC<DrawerItemProps> = ({ to, icon, label, isActive, onClick }) => {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'flex flex-col items-center justify-center gap-2 p-4 rounded-2xl transition-all touch-target',
        isActive
          ? 'bg-primary-muted text-primary border border-primary/20'
          : 'bg-bg-elevated hover:bg-bg-surface text-text-muted hover:text-text-primary border border-border-default',
      )}
    >
      <div className="p-2">{icon}</div>
      <span className="text-xs font-bold whitespace-nowrap">{label}</span>
    </Link>
  );
};

export const AppDrawerModal: React.FC<AppDrawerModalProps> = ({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { readingSelectionMode, setReadingSelectionMode } = useUIStore();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    onClose();
    navigate('/login');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <AppDrawer isOpen={isOpen} onClose={onClose}>
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="bg-bg-surface rounded-t-3xl border-t border-border-default p-6 pb-safe max-h-[80vh] overflow-y-auto"
          >
            {/* Handle Bar */}
            <div className="flex justify-center mb-4">
              <div className="w-12 h-1 rounded-full bg-border-default" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-text-primary">More Options</h2>
              <AppButton
                onClick={onClose}
                className="p-2 rounded-xl bg-bg-elevated hover:bg-bg-surface text-text-muted hover:text-text-primary transition-colors touch-target"
                variant="unstyled"
              >
                <X className="w-5 h-5" />
              </AppButton>
            </div>

            {/* Navigation Grid */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <DrawerItem
                to="/study"
                icon={<Layers className="w-6 h-6" />}
                label="Vocabulary"
                isActive={location.pathname === '/study'}
                onClick={onClose}
              />
              <DrawerItem
                to="/reading"
                icon={<BookOpen className="w-6 h-6" />}
                label="Reading"
                isActive={location.pathname === '/reading'}
                onClick={onClose}
              />
              <DrawerItem
                to="/cheat-codes"
                icon={<Pilcrow className="w-6 h-6" />}
                label="Cheat Codes"
                isActive={location.pathname === '/cheat-codes'}
                onClick={onClose}
              />
              <DrawerItem
                to="/blueprints"
                icon={<GraduationCap className="w-6 h-6" />}
                label="Blueprints"
                isActive={location.pathname === '/blueprints'}
                onClick={onClose}
              />
              <DrawerItem
                to="/roleplay"
                icon={<MessagesSquare className="w-6 h-6" />}
                label="Arena"
                isActive={location.pathname === '/roleplay'}
                onClick={onClose}
              />
              <DrawerItem
                to="/prosody"
                icon={<Activity className="w-6 h-6" />}
                label="Prosody"
                isActive={location.pathname === '/prosody'}
                onClick={onClose}
              />
            </div>

            {/* Account Section */}
            <div className="border-t border-border-default pt-4 mb-4">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3 px-1">
                Account
              </h3>
              <div className="flex flex-col gap-2">
                <Link
                  to="/profile"
                  onClick={onClose}
                  className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated hover:bg-bg-surface border border-border-default transition-all"
                >
                  <div className="p-2 rounded-xl bg-bg-surface">
                    <User className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-sm font-bold text-text-primary">Profile</span>
                </Link>
                <Link
                  to="/guide"
                  onClick={onClose}
                  className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated hover:bg-bg-surface border border-border-default transition-all"
                >
                  <div className="p-2 rounded-xl bg-bg-surface">
                    <HelpCircle className="w-5 h-5 text-text-muted" />
                  </div>
                  <span className="text-sm font-bold text-text-primary">Help & Guide</span>
                </Link>
                <AppButton
                  onClick={handleLogout}
                  className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated hover:bg-red-500/10 border border-border-default transition-all text-left"
                  variant="unstyled"
                >
                  <div className="p-2 rounded-xl bg-red-500/10">
                    <LogOut className="w-5 h-5 text-red-400" />
                  </div>
                  <span className="text-sm font-bold text-red-400">Log Out</span>
                </AppButton>
              </div>
            </div>

            {/* Layout Preferences */}
            <div className="border-t border-border-default pt-4 mb-4">
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-wide mb-3 px-1">
                Display & Layout
              </h3>
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-bg-elevated border border-border-default">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-text-primary">Grid View</span>
                    <span className="text-[10px] text-text-muted">Single vs Double column</span>
                  </div>
                  <GridViewToggle />
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-bg-elevated border border-border-default">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-text-primary">Reading Mode</span>
                    <span className="text-[10px] text-text-muted">Targeting precision</span>
                  </div>
                  <div className="flex bg-bg-surface p-1 rounded-xl border border-border-default overflow-hidden shadow-inner">
                    <button
                      onClick={() => setReadingSelectionMode('sentence')}
                      className={cn(
                        'flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all',
                        readingSelectionMode === 'sentence'
                          ? 'bg-bg-elevated text-primary shadow-sm border border-primary/20'
                          : 'text-text-muted hover:text-text-secondary',
                      )}
                    >
                      <Target size={12} /> Sentence
                    </button>
                    <button
                      onClick={() => setReadingSelectionMode('word')}
                      className={cn(
                        'flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all',
                        readingSelectionMode === 'word'
                          ? 'bg-bg-elevated text-primary shadow-sm border border-primary/20'
                          : 'text-text-muted hover:text-text-secondary',
                      )}
                    >
                      <ScanSearch size={12} /> Word
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Theme Toggle */}
            <div className="border-t border-border-default pt-4">
              <AppButton
                onClick={() => {
                  onToggleTheme();
                  onClose();
                }}
                className="w-full flex items-center justify-between p-4 rounded-2xl bg-bg-elevated hover:bg-bg-surface border border-border-default transition-all touch-target"
                variant="unstyled"
              >
                <span className="text-sm font-bold text-text-primary">Appearance</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted capitalize">{theme} Mode</span>
                  <div className="p-2 rounded-xl bg-bg-surface">
                    {theme === 'dark' ? (
                      <Moon className="w-5 h-5 text-indigo-400" />
                    ) : (
                      <Sun className="w-5 h-5 text-amber-500" />
                    )}
                  </div>
                </div>
              </AppButton>
            </div>
          </motion.div>
        </AppDrawer>
      )}
    </AnimatePresence>
  );
};

export default AppDrawerModal;
