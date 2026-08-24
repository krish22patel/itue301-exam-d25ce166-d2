import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, role, loading } = useContext(AuthContext);

  if (loading) {
    return <div className="spinner"></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Task 2 requirement: The HRPanel route must verify role === 'hr' before rendering.
  if (requiredRole && role !== requiredRole) {
    return (
      <div className="main-content" style={{ textAlign: 'center', paddingTop: '4rem' }}>
        <div className="alert-error" style={{ display: 'inline-block', maxWidth: '500px' }}>
          <h3 style={{ marginBottom: '0.5rem' }}>Access Denied</h3>
          <p>You do not have permission to view this page. This panel requires HR role authorization.</p>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
