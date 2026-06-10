import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import InstallPrompt from './components/InstallPrompt.jsx';
import Login from './pages/Login.jsx';
import EmployeeDashboard from './pages/EmployeeDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import TeamManagement from './pages/TeamManagement.jsx';
import EmployeeDetail from './pages/EmployeeDetail.jsx';
import Profile from './pages/Profile.jsx';

// Sends an authenticated user to the right home; otherwise to login.
const Home = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-full items-center justify-center text-muted">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
};

const App = () => (
  <>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute role="employee">
            <EmployeeDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="admin">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/team"
        element={
          <ProtectedRoute role="admin">
            <TeamManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/employees/:id"
        element={
          <ProtectedRoute role="admin">
            <EmployeeDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>

    {/* Mobile "Install App" prompt (Android native + iOS instructions) */}
    <InstallPrompt />
  </>
);

export default App;
