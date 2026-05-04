/**
 * Reusable route guard.
 * Redirects unauthenticated users to login and redirects users away from pages their role cannot access.
 */
import { Navigate } from 'react-router-dom';
import { Spinner } from 'react-bootstrap';
import { useSelector } from 'react-redux';

// Route wrapper used to protect pages from unauthenticated users and wrong roles.
export default function ProtectedRoute({ children, roles }) {
  const { user, token, loading } = useSelector((state) => state.auth);

  // No token means the user is definitely not logged in.
  // Send them to the shared login page.
  if (!token) return <Navigate to="/login" replace />;

  if (!user || loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" />
      </div>
    );
  }

  // A valid user is loaded, but their role is not allowed for this route.
  if (roles?.length && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
}
