import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  Outlet,
} from 'react-router-dom';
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
import ComponentShowcasePage from './components/Guide/ComponentShowcasePage';
import CostAnalyticsPage from './components/Analytics/CostAnalyticsPage';
import BloomScrollFeed from './components/BloomScroll/BloomScrollFeed';
import BloomPackImporter from './components/BloomScroll/BloomPackImporter';
import SupersetStudio from './components/Superset/SupersetStudio';
import SupersetLounge from './components/Superset/SupersetLounge';
import AdminRoute from './components/Layout/AdminRoute';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';

import { useEffect } from 'react';
import { useProgressStore } from './store/useProgressStore';
import { ErrorBoundary } from './components/Common/ErrorBoundary';

import AuthPage from './components/Auth/AuthPage';
import ResetPassword from './components/Auth/ResetPassword';
import AuthCallback from './components/Auth/AuthCallback';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import OnboardingLayout from './components/Onboarding/OnboardingLayout';
import ProfilePage from './components/Profile/ProfilePage';

import LandingPage from './components/Landing/LandingPage';
import ScrollToTop from './components/Common/ScrollToTop';
import PublicOnlyRoute from './components/Layout/PublicOnlyRoute';

import { AdminLayout } from './components/Admin/AdminLayout';
import { AdminUsersPage } from './components/Admin/AdminUsersPage';
import { AdminUserDetailPage } from './components/Admin/AdminUserDetailPage';
import { AdminActivityFeed } from './components/Admin/AdminActivityFeed';
import { AdminAnalyticsDashboard } from './components/Admin/AdminAnalyticsDashboard';
import { AdminSettingsPage } from './components/Admin/AdminSettingsPage';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <AppContent />
    </Router>
  );
}

function AppContent() {
  const location = useLocation();
  const checkStreak = useProgressStore((state) => state.checkStreak);
  const setUser = useProgressStore((state) => state.setUser);

  // We check for fullscreen routes here to avoid rendering the AppLayout dock
  const isFullScreen =
    location.pathname.startsWith('/onboarding') || location.pathname === '/login';

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;

    // Dynamically import to avoid circular deps
    import('./lib/auth').then(({ supabase }) => {
      // 1. Initial Check
      supabase.auth.getUser().then(({ data }) => {
        if (data.user?.id) {
          console.log('App: Initial user check found', data.user.id);
          setUser(data.user.id);
          checkStreak();
        } else {
          console.log('App: Initial user check found no user');
        }
      });

      // 2. Listen for Auth Changes (Sign In, Sign Out, Token Refresh, Mobile Restore)
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        console.log('App: Auth state change:', event, session?.user?.id);
        if (session?.user?.id) {
          setUser(session.user.id);
          checkStreak();
        } else {
          // Optionally handle sign out (setUser(null)) but check your store logic
        }
      });
      subscription = data.subscription;
    });

    return () => {
      if (subscription) subscription.unsubscribe();
    };
  }, [checkStreak, setUser]);

  // Handle Capacitor Deep Links (OAuth Redirects)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const setupDeepLinkListener = async () => {
      const { supabase } = await import('./lib/auth');

      CapacitorApp.addListener('appUrlOpen', async (data) => {
        console.log('App: Deep link opened:', data.url);

        // Standard Supabase OAuth URL: langapp://auth-callback#access_token=...&refresh_token=...
        const url = new URL(data.url);
        const hash = url.hash.substring(1); // remove #

        if (hash) {
          const params = new URLSearchParams(hash);
          const accessToken = params.get('access_token');
          const refreshToken = params.get('refresh_token');

          if (accessToken && refreshToken) {
            console.log('App: Setting session from deep link...');
            const { error } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });

            if (!error) {
              // Redirect to dashboard after successful session set
              window.location.href = '/dashboard';
            } else {
              console.error('App: Error setting session:', error.message);
            }
          }
        }
      });
    };

    setupDeepLinkListener();

    return () => {
      CapacitorApp.removeAllListeners();
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    const updateKeyboardHeight = () => {
      const viewport = window.visualViewport;
      if (!viewport) {
        root.style.setProperty('--keyboard-height', '0px');
        return;
      }

      const keyboardHeight = Math.max(
        0,
        Math.round(window.innerHeight - viewport.height - viewport.offsetTop),
      );
      root.style.setProperty('--keyboard-height', `${keyboardHeight}px`);
    };

    updateKeyboardHeight();

    const viewport = window.visualViewport;
    if (viewport) {
      viewport.addEventListener('resize', updateKeyboardHeight);
      viewport.addEventListener('scroll', updateKeyboardHeight);
    }
    window.addEventListener('orientationchange', updateKeyboardHeight);
    window.addEventListener('resize', updateKeyboardHeight);

    return () => {
      if (viewport) {
        viewport.removeEventListener('resize', updateKeyboardHeight);
        viewport.removeEventListener('scroll', updateKeyboardHeight);
      }
      window.removeEventListener('orientationchange', updateKeyboardHeight);
      window.removeEventListener('resize', updateKeyboardHeight);
      root.style.setProperty('--keyboard-height', '0px');
    };
  }, []);

  return (
    <Routes location={location}>
      {/* Public Routes */}
      <Route element={<PublicOnlyRoute />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<AuthPage />} />
        <Route path="/signup" element={<AuthPage initialMode="signup" />} />
      </Route>
      <Route path="/auth/reset-password" element={<ResetPassword />} />
      <Route path="/auth/callback" element={<AuthCallback />} />
      {/* Admin Routes (Protected by AdminLayout internal check) */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminAnalyticsDashboard />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="users/:userId" element={<AdminUserDetailPage />} />
        <Route path="activity" element={<AdminActivityFeed />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>
      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        {/* Layout Wrapper -> Inside Protected because Layout has sensitive data/nav */}
        <Route
          element={
            isFullScreen ? (
              <Outlet />
            ) : (
              <AppLayout>
                <Outlet />
              </AppLayout>
            )
          }
        >
          {/* <Route path="/" element={<Navigate to="/dashboard" replace />} /> Removed: Landing Page is now root */}
          <Route
            path="/dashboard"
            element={
              <ErrorBoundary label="Dashboard">
                <Dashboard />
              </ErrorBoundary>
            }
          />
          <Route
            path="/library"
            element={
              <ErrorBoundary label="Library">
                <Library />
              </ErrorBoundary>
            }
          />

          <Route
            path="/study"
            element={
              <ErrorBoundary label="Vocabulary Studio">
                <VocabularyStudio />
              </ErrorBoundary>
            }
          />
          {/* Legacy Routes Redirect */}
          <Route path="/vocab" element={<Navigate to="/study?tab=lexicon" replace />} />
          <Route path="/flashcards" element={<Navigate to="/study?tab=flashcards" replace />} />
          <Route path="/practice" element={<Navigate to="/study?tab=practice" replace />} />

          <Route
            path="/reading"
            element={
              <ErrorBoundary label="Reading">
                <ReadingPage />
              </ErrorBoundary>
            }
          />
          <Route
            path="/cheat-codes"
            element={
              <ErrorBoundary label="Cheat Codes">
                <CheatCodePage />
              </ErrorBoundary>
            }
          />
          <Route
            path="/blueprints"
            element={
              <ErrorBoundary label="Blueprints">
                <BlueprintView />
              </ErrorBoundary>
            }
          />
          <Route
            path="/guide"
            element={
              <ErrorBoundary label="Guide">
                <GuidePage />
              </ErrorBoundary>
            }
          />
          <Route
            path="/components"
            element={
              <ErrorBoundary label="Component Showcase">
                <ComponentShowcasePage />
              </ErrorBoundary>
            }
          />
          <Route
            path="/roleplay"
            element={
              <ErrorBoundary label="Roleplay Arena">
                <RoleplayArena />
              </ErrorBoundary>
            }
          />
          <Route
            path="/prosody"
            element={
              <ErrorBoundary label="Prosody Lab">
                <ProsodyLab />
              </ErrorBoundary>
            }
          />
          <Route
            path="/bloom"
            element={
              <ErrorBoundary label="BloomScroll">
                <BloomScrollFeed />
              </ErrorBoundary>
            }
          />
          <Route
            path="/import"
            element={
              <ErrorBoundary label="Import">
                <JsonImporter />
              </ErrorBoundary>
            }
          />
          <Route
            path="/import/superset"
            element={
              <ErrorBoundary label="Superset Studio">
                <SupersetStudio />
              </ErrorBoundary>
            }
          />
          <Route
            path="/superset/:setId"
            element={
              <ErrorBoundary label="Superset Lounge">
                <SupersetLounge />
              </ErrorBoundary>
            }
          />

          {/* Admin Only Routes */}
          <Route element={<AdminRoute />}>
            <Route
              path="/analytics"
              element={
                <ErrorBoundary label="Analytics">
                  <CostAnalyticsPage />
                </ErrorBoundary>
              }
            />
            <Route
              path="/bloom/import"
              element={
                <ErrorBoundary label="BloomScroll Import">
                  <BloomPackImporter />
                </ErrorBoundary>
              }
            />
          </Route>

          {/* Onboarding is also protected (must be signed in to set profile) */}
          <Route
            path="/onboarding"
            element={
              <ErrorBoundary label="Onboarding">
                <OnboardingLayout />
              </ErrorBoundary>
            }
          />

          <Route
            path="/profile"
            element={
              <ErrorBoundary label="Profile">
                <ProfilePage />
              </ErrorBoundary>
            }
          />
        </Route>{' '}
        {/* End Layout Wrapper */}
      </Route>{' '}
      {/* End ProtectedRoute */}
    </Routes>
  );
}

export default App;
