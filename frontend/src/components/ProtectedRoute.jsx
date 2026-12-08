import { Navigate } from 'react-router-dom';
import { homeFor, useAuth } from '../context/AuthContext.jsx';

// Wraps a route element.
// - No token: back to the login page.
// - Optional `role` prop: a logged-in user with a different role is sent to
//   their own home, and the wrapped page is never rendered (so a lazy page's
//   chunk is not even downloaded).
export default function ProtectedRoute({ children, role }) {
  const { token, role: userRole } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }
  if (role && userRole !== role) {
    return <Navigate to={homeFor(userRole)} replace />;
  }
  return children;
}
