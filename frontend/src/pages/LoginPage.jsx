import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import { apiRequest } from '../api.js';
import Icon from '../components/Icon.jsx';
import { useAuth } from '../context/AuthContext.jsx';

// Selling points shown beside the form. All of them describe real features.
const FEATURES = [
  {
    icon: 'package',
    title: 'Book in under a minute',
    text: 'Pick an origin hub, enter the destination and weight, and you are done.',
  },
  {
    icon: 'rupee',
    title: 'Transparent pricing',
    text: '₹50 base + ₹20 per kg. Express delivery is 1.5×. You see the charge before you book.',
  },
  {
    icon: 'pin',
    title: 'Track every step',
    text: 'Booked, in transit, out for delivery, delivered - always know where your parcel is.',
  },
  {
    icon: 'shield',
    title: 'Secure account',
    text: 'Passwords are hashed and every request is authenticated with a signed token.',
  },
];

// Where a user lands after logging in.
function homeFor(role) {
  return role === 'agent' ? '/agent' : '/my-parcels';
}

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Already logged in: no reason to show the form.
  if (token) {
    return <Navigate to={homeFor(role)} replace />;
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
    setNotice('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, phone, password },
        });
        setMode('login');
        setPassword('');
        setNotice('Registration successful. Please log in.');
      } else {
        const data = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
        login(data.customer, data.token);
        navigate(homeFor(data.customer.role), { replace: true });
      }
    } catch (err) {
      // err.status is missing when the request never reached the server.
      setError(err.status ? err.message : 'Cannot reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-layout">
      <section className="hero">
        <span className="eyebrow">Courier booking &amp; tracking</span>
        <h1>Send it today. Track it all the way.</h1>
        <p className="hero-lead">
          SwiftParcel moves parcels between regional hubs and your customer&apos;s doorstep, with
          clear pricing and live status at every stage.
        </p>

        <ul className="feature-list">
          {FEATURES.map((feature) => (
            <li key={feature.title}>
              <span className="feature-icon">
                <Icon name={feature.icon} />
              </span>
              <div>
                <strong>{feature.title}</strong>
                <span>{feature.text}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="card auth-card">
        <h2>{mode === 'login' ? 'Login' : 'Create an account'}</h2>
        <p className="muted auth-subtitle">
          {mode === 'login'
            ? 'Sign in to book and track your parcels.'
            : 'Register as a customer to start sending parcels.'}
        </p>

        {notice && <p className="alert alert-success">{notice}</p>}
        {error && <p className="alert alert-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <label>
                Name
                <input value={name} onChange={(e) => setName(e.target.value)} required />
              </label>
              <label>
                Phone
                <input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </label>
            </>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </label>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </form>

        {mode === 'login' ? (
          <p className="muted auth-switch">
            New customer?{' '}
            <button type="button" className="link-button" onClick={() => switchMode('register')}>
              Create an account
            </button>
          </p>
        ) : (
          <p className="muted auth-switch">
            Already registered?{' '}
            <button type="button" className="link-button" onClick={() => switchMode('login')}>
              Login
            </button>
          </p>
        )}
      </section>
    </div>
  );
}
