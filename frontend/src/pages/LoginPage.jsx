import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, Lock, Mail, ShieldAlert, Calendar, ShieldCheck, UserCheck } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }

      login(data.employee, data.token);
      navigate('/my-leaves');
    } catch (err) {
      setError(err.message || 'Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="main-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 120px)' }}>
      <div className="form-container" style={{ width: '100%', maxWidth: '520px', padding: '2.75rem 2.25rem' }}>
        {/* Brand Hero Badge */}
        <div style={{ textAlign: 'center', marginBottom: '2.25rem' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
              display: 'inline-flex',
              alignItems: 'center',
              justify.content: 'center',
              marginBottom: '1.25rem',
              color: 'white',
              boxShadow: '0 10px 30px rgba(99, 102, 241, 0.4)',
            }}
          >
            <Calendar size={32} />
          </div>
          <h2 className="page-title" style={{ fontSize: '1.85rem' }}>
            TechSolutions Portal
          </h2>
          <p className="page-subtitle">Sign in to manage leave applications and approvals</p>
        </div>

        {error && (
          <div className="alert-error">
            <ShieldAlert size={22} />
            <span style={{ fontWeight: '600' }}>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Work Email Address</label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                className="form-input"
                placeholder="alok@techsolutions.com or krish@techsolutions.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '2.75rem' }}
              />
              <Mail
                size={19}
                style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '2.75rem' }}
              />
              <Lock
                size={19}
                style={{ position: 'absolute', left: '0.95rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.85rem', fontSize: '1rem', marginTop: '0.5rem' }}
            disabled={loading}
          >
            <LogIn size={20} />
            {loading ? 'Authenticating Credentials...' : 'Sign In to Portal'}
          </button>
        </form>

        {/* Demo Switcher Quick Buttons */}
        <div className="demo-accounts">
          <p className="demo-title">Quick Demo Login (Practical Exam)</p>
          <div className="demo-btn-group">
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: '0.82rem', padding: '0.5rem 0.85rem' }}
              onClick={() => fillDemoAccount('alok@techsolutions.com')}
            >
              <UserCheck size={16} style={{ color: '#818cf8' }} />
              Fill Employee (Alok)
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: '0.82rem', padding: '0.5rem 0.85rem' }}
              onClick={() => fillDemoAccount('krish@techsolutions.com')}
            >
              <ShieldCheck size={16} style={{ color: '#ec4899' }} />
              Fill HR (Krish Patel)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
