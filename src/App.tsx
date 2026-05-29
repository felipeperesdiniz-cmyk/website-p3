import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import Landing from './pages/Landing';
import SignIn from './pages/SignIn';
import { CoachDashboard } from './pages/dashboard/CoachDashboard';
import { StrengthDashboard } from './pages/dashboard/StrengthDashboard';
import { PhysioDashboard } from './pages/dashboard/PhysioDashboard';
import { AthleteDashboard } from './pages/dashboard/AthleteDashboard';
import { AthletesPage } from './pages/Athletes';
import { TrainingPage } from './pages/Training';
import { CalendarPage } from './pages/Calendar';
import { WellnessPage } from './pages/Wellness';
import { RecoveryPage } from './pages/Recovery';
import { AnalyticsPage } from './pages/Analytics';
import { MessagesPage } from './pages/Messages';
import { SettingsPage } from './pages/Settings';

function RoleDashboard() {
  const { profile, demoRole } = useAuth();
  const role = profile?.role ?? demoRole;
  if (role === 'strength_coach') return <StrengthDashboard />;
  if (role === 'physio' || role === 'trainer') return <PhysioDashboard />;
  if (role === 'athlete') return <AthleteDashboard />;
  return <CoachDashboard />;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, profile, demoRole, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
  const isAuthed = session || demoRole || profile;
  return isAuthed ? <>{children}</> : <Navigate to="/signin" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/signin" element={<SignIn />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<RoleDashboard />} />
        <Route path="athletes" element={<AthletesPage />} />
        <Route path="training" element={<TrainingPage />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="wellness" element={<WellnessPage />} />
        <Route path="recovery" element={<RecoveryPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
