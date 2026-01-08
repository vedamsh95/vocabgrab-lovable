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
import { AnimatePresence } from 'framer-motion';

function AppRoutes() {
  const location = useLocation();
  const checkStreak = useProgressStore(state => state.checkStreak);

  useEffect(() => {
    checkStreak();
  }, [checkStreak]);

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/library" element={<Library />} />
        <Route path="/import" element={<JsonImporter />} />
        <Route path="/import" element={<JsonImporter />} />
        <Route path="/study" element={<VocabularyStudio />} />
        {/* Legacy Routes Redirect? Or just remove them. */}
        <Route path="/vocab" element={<Navigate to="/study?tab=lexicon" replace />} />
        <Route path="/flashcards" element={<Navigate to="/study?tab=flashcards" replace />} />
        <Route path="/practice" element={<Navigate to="/study?tab=practice" replace />} />
        <Route path="/reading" element={<ReadingPage />} />
        <Route path="/cheat-codes" element={<CheatCodePage />} />
        <Route path="/blueprints" element={<BlueprintView />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/roleplay" element={<RoleplayArena />} />
        <Route path="/prosody" element={<ProsodyLab />} />
        <Route path="/analytics" element={<CostAnalyticsPage />} />
        <Route path="/bloom" element={<BloomScrollFeed />} />
        <Route path="/bloom/import" element={<BloomPackImporter />} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  return (
    <Router>
      <AppLayout>
        <AppRoutes />
      </AppLayout>
    </Router>
  );
}

export default App;
