import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { apiRequest } from '../api.js';
import ParcelCard from '../components/ParcelCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_OPTIONS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [cancelError, setCancelError] = useState('');
  const [attempt, setAttempt] = useState(0); // increased by "Try again" to re-run the effect

  useEffect(() => {
    let ignore = false; // set when the component unmounts before the request ends

    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        // apiRequest sends "Authorization: Bearer <token>".
        const body = await apiRequest('/parcels/my', { token });
        if (!ignore) setParcels(body.data);
      } catch (err) {
        if (err.status === 401) {
          // Token missing, invalid or expired: end the session.
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!ignore) setError('Unable to load your parcels. Please try again.');
      } finally {
        // Runs on success and on failure, so the spinner always stops.
        if (!ignore) setLoading(false);
      }
    }

    loadParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate, attempt]);

  // Filtering happens at render time on the full array kept in state,
  // so changing the dropdown never triggers a new API request.
  const visibleParcels =
    statusFilter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === statusFilter);

  // Summary numbers for the top of the page, also derived from the array.
  const deliveredCount = parcels.filter((parcel) => parcel.status === 'delivered').length;
  const cancelledCount = parcels.filter((parcel) => parcel.status === 'cancelled').length;
  const activeCount = parcels.length - deliveredCount - cancelledCount;

  async function handleCancel(trackingId) {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    if (!parcel) return;

    setCancelError('');
    try {
      const body = await apiRequest(`/parcels/${parcel._id}/cancel`, { method: 'PATCH', token });
      // Replace just that parcel with the server's copy - no full re-fetch.
      setParcels((current) => current.map((p) => (p._id === body.data._id ? body.data : p)));
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setCancelError(err.status ? err.message : 'Could not cancel the parcel. Please try again.');
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted page-subtitle">Every shipment you have booked, newest first.</p>
        </div>

        <label className="filter">
          Status
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {!loading && !error && parcels.length > 0 && (
        <div className="stats">
          <div className="stat">
            <span className="stat-value">{parcels.length}</span>
            <span className="stat-label">Total parcels</span>
          </div>
          <div className="stat">
            <span className="stat-value">{activeCount}</span>
            <span className="stat-label">In progress</span>
          </div>
          <div className="stat">
            <span className="stat-value">{deliveredCount}</span>
            <span className="stat-label">Delivered</span>
          </div>
          <div className="stat">
            <span className="stat-value">{cancelledCount}</span>
            <span className="stat-label">Cancelled</span>
          </div>
        </div>
      )}

      {cancelError && <p className="alert alert-error">{cancelError}</p>}

      {loading && <p className="loading">Loading your parcels…</p>}

      {!loading && error && (
        <p className="alert alert-error">
          {error}{' '}
          <button type="button" className="link-button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </p>
      )}

      {!loading && !error && visibleParcels.length === 0 && (
        <div className="card empty-state">
          {parcels.length === 0 ? (
            <>
              <p>You have not booked any parcels yet.</p>
              <Link to="/book" className="btn btn-primary">
                Book your first parcel
              </Link>
            </>
          ) : (
            <p>No parcels match this status.</p>
          )}
        </div>
      )}

      {!loading && !error && (
        <div className="parcel-grid">
          {visibleParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
