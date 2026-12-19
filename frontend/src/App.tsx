import { Navigate, Route, Routes } from 'react-router-dom';
import { FitnessLayout } from '@/layouts/FitnessLayout';
import {
  FitnessProtectedRoute,
  PublicOnlyRoute,
  ScrollToTop,
} from '@/routes/FitnessRoutes';
import LandingPage from '@/pages/fitsync/LandingPage';
import AuthPage from '@/pages/fitsync/AuthPage';
import OnboardingPage from '@/pages/fitsync/OnboardingPage';
import DashboardPage from '@/pages/fitsync/DashboardPage';
import FitnessProfilePage from '@/pages/fitsync/FitnessProfilePage';
import PlannerPage from '@/pages/fitsync/PlannerPage';
import NutritionPage from '@/pages/fitsync/NutritionPage';
import FormAnalyzerPage from '@/pages/fitsync/FormAnalyzerPage';
import SchedulerPage from '@/pages/fitsync/SchedulerPage';
import ProgressPage from '@/pages/fitsync/ProgressPage';
import CoachPage from '@/pages/fitsync/CoachPage';
import FitnessSettingsPage from '@/pages/fitsync/FitnessSettingsPage';
import FitnessNotFoundPage from '@/pages/fitsync/FitnessNotFoundPage';

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <AuthPage mode="login" />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <PublicOnlyRoute>
              <AuthPage mode="signup" />
            </PublicOnlyRoute>
          }
        />
        <Route
          path="/onboarding"
          element={
            <FitnessProtectedRoute>
              <OnboardingPage />
            </FitnessProtectedRoute>
          }
        />
        <Route
          element={
            <FitnessProtectedRoute>
              <FitnessLayout />
            </FitnessProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile" element={<FitnessProfilePage />} />
          <Route path="/planner" element={<PlannerPage />} />
          <Route path="/nutrition" element={<NutritionPage />} />
          <Route path="/analyzer" element={<FormAnalyzerPage />} />
          <Route path="/schedule" element={<SchedulerPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/coach" element={<CoachPage />} />
          <Route path="/settings" element={<FitnessSettingsPage />} />
        </Route>
        <Route path="/404" element={<FitnessNotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </>
  );
}
