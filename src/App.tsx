import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import JsonImporter from './components/Import/JsonImporter';
import VocabularyStudio from './components/Vocabulary/VocabularyStudio';
import RoleplayArena from './components/Practice/RoleplayArena';
import ProsodyLab from './components/Practice/ProsodyLab';
import BlueprintView from './components/Lessons/BlueprintView';
import AppLayout from './components/Layout/AppLayout';

import Library from './components/Library/Library';
import ReadingPage from './components/Reading/ReadingPage';
import CheatCodePage from './components/Lessons/CheatCodePage';
import GuidePage from './components/Guide/GuidePage';
import CostAnalyticsPage from './components/Analytics/CostAnalyticsPage';
import BloomScrollFeed from './components/BloomScroll/BloomScrollFeed';
import BloomPackImporter from './components/BloomScroll/BloomPackImporter';

import { useEffect } from 'react';
import { useProgressStore } from './store/useProgressStore';
import { AnimatePresence, motion } from 'framer-motion';
import { ErrorBoundary } from './components/Common/ErrorBoundary';

function AppRoutes() {
  const location = useLocation();
  const checkStreak = useProgressStore(state => state.checkStreak);

  useEffect(() => {
    checkStreak();
  }, [checkStreak]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="w-full h-full"
      >
        <Routes location={location}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={
            <ErrorBoundary label="Dashboard">
              <Dashboard />
            </ErrorBoundary>
          } />
          <Route path="/library" element={
            <ErrorBoundary label="Library">
              <Library />
            </ErrorBoundary>
          } />
          <Route path="/import" element={
            <ErrorBoundary label="Import">
              <JsonImporter />
            </ErrorBoundary>
          } />

          <Route path="/study" element={
            <ErrorBoundary label="Vocabulary Studio">
              <VocabularyStudio />
            </ErrorBoundary>
          } />
          {/* Legacy Routes Redirect */}
          <Route path="/vocab" element={<Navigate to="/study?tab=lexicon" replace />} />
          <Route path="/flashcards" element={<Navigate to="/study?tab=flashcards" replace />} />
          <Route path="/practice" element={<Navigate to="/study?tab=practice" replace />} />

          <Route path="/reading" element={
            <ErrorBoundary label="Reading">
              <ReadingPage />
            </ErrorBoundary>
          } />
          <Route path="/cheat-codes" element={
            <ErrorBoundary label="Cheat Codes">
              <CheatCodePage />
            </ErrorBoundary>
          } />
          <Route path="/blueprints" element={
            <ErrorBoundary label="Blueprints">
              <BlueprintView />
            </ErrorBoundary>
          } />
          <Route path="/guide" element={
            <ErrorBoundary label="Guide">
              <GuidePage />
            </ErrorBoundary>
          } />
          <Route path="/roleplay" element={
            <ErrorBoundary label="Roleplay Arena">
              <RoleplayArena />
            </ErrorBoundary>
          } />
          <Route path="/prosody" element={
            <ErrorBoundary label="Prosody Lab">
              <ProsodyLab />
            </ErrorBoundary>
          } />
          <Route path="/analytics" element={
            <ErrorBoundary label="Analytics">
              <CostAnalyticsPage />
            </ErrorBoundary>
          } />
          <Route path="/bloom" element={
            <ErrorBoundary label="BloomScroll">
              <BloomScrollFeed />
            </ErrorBoundary>
          } />
          <Route path="/bloom/import" element={
            <ErrorBoundary label="BloomScroll Import">
              <BloomPackImporter />
            </ErrorBoundary>
          } />
          <Route path="/onboarding" element={
            <ErrorBoundary label="Onboarding">
              <OnboardingLayout />
            </ErrorBoundary>
          } />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

import OnboardingLayout from './components/Onboarding/OnboardingLayout';

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const location = useLocation();
  const isFullScreen = location.pathname.startsWith('/onboarding');

  return (
    isFullScreen ? (
      <AppRoutes />
    ) : (
      <AppLayout>
        <AppRoutes />
      </AppLayout>
    )
  );
}

export default App;
