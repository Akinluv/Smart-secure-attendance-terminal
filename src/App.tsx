import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { Toaster } from '@/components/ui/sonner';
import LoginPage from '@/pages/LoginPage';
import ForgotPasswordPage from '@/pages/ForgotPasswordPage';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DashboardPage from '@/pages/DashboardPage';
import StudentsPage from '@/pages/StudentsPage';
import StaffPage from '@/pages/StaffPage';
import ParentsPage from '@/pages/ParentsPage';
import RfidRegistrationPage from '@/pages/RfidRegistrationPage';
import LiveAttendancePage from '@/pages/LiveAttendancePage';
import DevicesPage from '@/pages/DevicesPage';
import ReportsPage from '@/pages/ReportsPage';
import SettingsPage from '@/pages/SettingsPage';
import ProfilePage from '@/pages/ProfilePage';
import type { UserRole } from '@/types';

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: UserRole[] }) {
  const { currentUser, userData, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#F8FAF9] to-[#D1FAE5]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0B7A3B]"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && userData && !allowedRoles.includes(userData.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="students" element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'reception', 'teacher']}><StudentsPage /></ProtectedRoute>} />
        <Route path="staff" element={<ProtectedRoute allowedRoles={['super_admin', 'admin']}><StaffPage /></ProtectedRoute>} />
        <Route path="parents" element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'reception']}><ParentsPage /></ProtectedRoute>} />
        <Route path="rfid-registration" element={<ProtectedRoute allowedRoles={['super_admin', 'admin']}><RfidRegistrationPage /></ProtectedRoute>} />
        <Route path="live-attendance" element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'teacher', 'reception']}><LiveAttendancePage /></ProtectedRoute>} />
        <Route path="devices" element={<ProtectedRoute allowedRoles={['super_admin', 'admin']}><DevicesPage /></ProtectedRoute>} />
        <Route path="reports" element={<ProtectedRoute allowedRoles={['super_admin', 'admin', 'teacher']}><ReportsPage /></ProtectedRoute>} />
        <Route path="settings" element={<ProtectedRoute allowedRoles={['super_admin', 'admin']}><SettingsPage /></ProtectedRoute>} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster position="top-right" richColors />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
