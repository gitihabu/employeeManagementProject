/**
 * Top-level frontend routing file.
 * Loads the logged-in user from an existing JWT token, renders the shared navbar and maps URLs to pages.
 * ProtectedRoute is used to block pages based on employee or HR role.
 */
import { useEffect } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadMe } from './store/slices/authSlice.js';
import AppNavbar from './components/AppNavbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import OnboardingApplication from './pages/OnboardingApplication.jsx';
import PersonalInformation from './pages/PersonalInformation.jsx';
import EmployeeVisaStatus from './pages/EmployeeVisaStatus.jsx';
import HRHiringManagement from './pages/HRHiringManagement.jsx';
import HRApplicationDetail from './pages/HRApplicationDetail.jsx';
import HREmployeeProfiles from './pages/HREmployeeProfiles.jsx';
import HRVisaManagement from './pages/HRVisaManagement.jsx';
import NotFound from './pages/NotFound.jsx';

// App is intentionally small: it restores auth state, displays layout and defines routes.
export default function App() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  // If a token exists after refresh, ask the backend who the user is so Redux is restored.
  useEffect(() => {
    if (token && !user) dispatch(loadMe());
  }, [dispatch, token, user]);

  return (
    <>
      <AppNavbar />
      <main className="page-shell flex-grow-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register/:token" element={<Register />} />
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute roles={["employee"]}>
                <OnboardingApplication />
              </ProtectedRoute>
            }
          />
          <Route
            path="/personal-info"
            element={
              <ProtectedRoute roles={["employee"]}>
                <PersonalInformation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/visa-status"
            element={
              <ProtectedRoute roles={["employee"]}>
                <EmployeeVisaStatus />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hr/hiring"
            element={
              <ProtectedRoute roles={["hr"]}>
                <HRHiringManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hr/applications/:id"
            element={
              <ProtectedRoute roles={["hr"]}>
                <HRApplicationDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hr/employees"
            element={
              <ProtectedRoute roles={["hr"]}>
                <HREmployeeProfiles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hr/visa"
            element={
              <ProtectedRoute roles={["hr"]}>
                <HRVisaManagement />
              </ProtectedRoute>
            }
          />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
