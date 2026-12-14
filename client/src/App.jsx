import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import SkillAssessmentPage from './pages/SkillAssessmentPage';
import AssessmentInstructionsPage from './pages/AssessmentInstructionsPage';
import AssessmentQuizPage from './pages/AssessmentQuizPage';
import AssessmentResultsPage from './pages/AssessmentResultsPage';
import SkillGapAnalysisPage from './pages/SkillGapAnalysisPage';
import JobReadinessPage from './pages/JobReadinessPage';
import LearningRoadmapPage from './pages/LearningRoadmapPage';
import PracticeArenaPage from './pages/PracticeArenaPage';
import PracticeResultsPage from './pages/PracticeResultsPage';
import ProgressAnalyticsPage from './pages/ProgressAnalyticsPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments"
            element={
              <ProtectedRoute>
                <SkillAssessmentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/instructions"
            element={
              <ProtectedRoute>
                <AssessmentInstructionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/quiz"
            element={
              <ProtectedRoute>
                <AssessmentQuizPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/results/:id"
            element={
              <ProtectedRoute>
                <AssessmentResultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/skill-gap"
            element={
              <ProtectedRoute>
                <SkillGapAnalysisPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/job-readiness"
            element={
              <ProtectedRoute>
                <JobReadinessPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap"
            element={
              <ProtectedRoute>
                <LearningRoadmapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice"
            element={
              <ProtectedRoute>
                <PracticeArenaPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/practice/results"
            element={
              <ProtectedRoute>
                <PracticeResultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <ProgressAnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
