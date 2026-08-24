import React, { useContext } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { Calendar, FilePlus, List, Shield, LogOut, User, Sun, Moon } from 'lucide-react';

const Navbar = () => {
  const { employee, role, isAuthenticated, logout } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={isAuthenticated ? '/my-leaves' : '/'} className="brand-logo">
          <div className="brand-logo-icon">
            <Calendar size={22} />
          </div>
          <span>TechSolutions Leave Portal</span>
        </NavLink>

        <nav>
          <ul className="nav-links">
            {isAuthenticated ? (
              <>
                <li>
                  <NavLink to="/my-leaves" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <List size={18} />
                    My Leaves
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/apply" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                    <FilePlus size={18} />
                    Apply Leave
                  </NavLink>
                </li>
                {role === 'hr' && (
                  <li>
                    <NavLink to="/hr" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                      <Shield size={18} />
                      HR Panel
                    </NavLink>
                  </li>
                )}
              </>
            ) : (
              <li>
                <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                  <User size={18} />
                  Login
                </NavLink>
              </li>
            )}
          </ul>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          {/* Theme Toggle Button (Dark / White Light Mode) */}
          <button
            onClick={toggleTheme}
            className="theme-toggle-btn"
            title={`Switch to ${theme === 'dark' ? 'Light (White)' : 'Dark'} Mode`}
          >
            {theme === 'dark' ? <Sun size={20} style={{ color: '#f59e0b' }} /> : <Moon size={20} style={{ color: '#6366f1' }} />}
          </button>

          {isAuthenticated && (
            <div className="nav-user">
              <div className="user-badge">
                <User size={14} />
                <span>{employee?.name}</span>
                <span className={`role-pill ${role === 'hr' ? 'hr' : ''}`}>{role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.85rem' }}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
