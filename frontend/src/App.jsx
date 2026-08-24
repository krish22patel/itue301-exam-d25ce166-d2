import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import ApplyLeavePage from './pages/ApplyLeavePage';
import MyLeavesPage from './pages/MyLeavesPage';

// Task 2 & Mandatory Requirement: Lazy-loaded route for HR Panel using React.lazy + Suspense
const HRPanel = lazy(() => import('./pages/HRPanel'));

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <div className="app-container">
            <Navbar />
            <Routes>
              <Route path="/" element={<LoginPage />} />

              <Route
                path="/apply"
                element={
                  <ProtectedRoute>
                    <ApplyLeavePage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-leaves"
                element={
                  <ProtectedRoute>
                    <MyLeavesPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/hr"
                element={
                  <ProtectedRoute requiredRole="hr">
                    <Suspense fallback={<div className="spinner"></div>}>
                      <HRPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
