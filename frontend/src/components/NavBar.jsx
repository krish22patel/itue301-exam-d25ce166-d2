import { Link, useLocation, useNavigate } from 'react-router-dom';

import Icon from './Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  // Highlights the link of the page that is currently open.
  function linkClass(path) {
    return pathname === path ? 'nav-link active' : 'nav-link';
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Icon name="truck" size={22} />
          </span>
          <span className="brand-name">
            <span className="brand-word">
              Swift<span className="brand-accent">Parcel</span>
            </span>
            <span className="brand-tag">Regional courier house</span>
          </span>
        </Link>

        <nav className="nav-links">
          {!token && (
            <Link to="/" className={linkClass('/')}>
              Login
            </Link>
          )}

          {token && role === 'customer' && (
            <>
              <Link to="/book" className={linkClass('/book')}>
                Book Parcel
              </Link>
              <Link to="/my-parcels" className={linkClass('/my-parcels')}>
                My Parcels
              </Link>
            </>
          )}

          {role === 'admin' && (
            <Link to="/admin" className={linkClass('/admin')}>
              Admin
            </Link>
          )}

          {role === 'agent' && (
            <Link to="/agent" className={linkClass('/agent')}>
              Agent Panel
            </Link>
          )}

          {token && (
            <>
              <span className="nav-user">
                <span className="avatar">{customer?.name?.charAt(0).toUpperCase()}</span>
                <span className="nav-user-name">{customer?.name}</span>
                <span className="role-badge">{role}</span>
              </span>
              <button type="button" className="btn btn-ghost btn-small" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
