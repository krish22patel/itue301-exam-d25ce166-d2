import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const NEXT_STATUSES = ['in-transit', 'out-for-delivery', 'delivered'];

// Loaded with React.lazy from App.jsx, so this file becomes its own chunk
// that is downloaded only when an agent opens /agent.
export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState(NEXT_STATUSES[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadHubs() {
      try {
        const body = await apiRequest('/hubs');
        if (!ignore) setHubs(body.data);
      } catch {
        if (!ignore) setError('Unable to load hubs.');
      } finally {
        if (!ignore) setHubsLoading(false);
      }
    }

    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  // PATCH /hubs/:id flips isOperational (and clears the server's hub cache).
  async function handleToggleHub(hubId) {
    setError('');
    setMessage('');
    try {
      const body = await apiRequest(`/hubs/${hubId}`, { method: 'PATCH', token });
      setHubs((current) => current.map((hub) => (hub._id === hubId ? body.data : hub)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message);
    }
  }

  // PATCH /parcels/:id/status moves a parcel one step forward.
  async function handleStatusSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      const body = await apiRequest(`/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      setMessage(`${body.data.trackingId}: ${body.message}`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Agent Panel</h1>
          <p className="muted page-subtitle">Move parcels along their journey and manage hub availability.</p>
        </div>
      </div>

      {message && <p className="alert alert-success">{message}</p>}
      {error && <p className="alert alert-error">{error}</p>}

      <div className="card">
        <h2>Parcel status updates</h2>
        <p className="muted">
          Enter a parcel&apos;s database ID and its next status. A parcel moves one step at a time:
          booked → in-transit → out-for-delivery → delivered.
        </p>
        <form className="inline-form" onSubmit={handleStatusSubmit}>
          <input
            value={parcelId}
            onChange={(e) => setParcelId(e.target.value)}
            placeholder="Parcel _id"
            required
          />
          <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
            {NEXT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            Update status
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Hubs</h2>
        {hubsLoading ? (
          <p className="loading">Loading hubs…</p>
        ) : (
          <ul className="hub-list">
            {hubs.map((hub) => (
              <li key={hub._id}>
                <span className="hub-name">
                  <strong>{hub.name}</strong>
                  <span className="muted">
                    {hub.city} · {hub.pincode}
                  </span>
                </span>
                <span className={hub.isOperational ? 'hub-badge hub-open' : 'hub-badge hub-closed'}>
                  {hub.isOperational ? 'Operational' : 'Not operational'}
                </span>
                <button type="button" className="btn btn-small" onClick={() => handleToggleHub(hub._id)}>
                  {hub.isOperational ? 'Close hub' : 'Open hub'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
