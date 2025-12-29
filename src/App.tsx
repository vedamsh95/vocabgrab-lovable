import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import JsonImporter from './components/Import/JsonImporter';
import VocabTable from './components/Vocab/VocabTable';
import FlashcardDeck from './components/Flashcards/FlashcardDeck';
import PracticeArena from './components/Practice/PracticeArena';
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
        <Route path="/vocab" element={<VocabTable />} />
        <Route path="/flashcards" element={<FlashcardDeck />} />
        <Route path="/practice" element={<PracticeArena />} />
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
