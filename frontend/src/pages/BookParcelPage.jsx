import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { calculateCharge } from '../utils/charge.js';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  // Hubs for the "origin hub" dropdown.
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  // Controlled form inputs.
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  // Derived during render from the other state values - not stored in state.
  const weight = Number(weightKg);
  const hasWeight = weightKg !== '' && weight > 0;
  const estimate = hasWeight ? calculateCharge(weight, serviceType) : null;
  // The parts of the charge shown in the summary panel (also derived).
  const weightCharge = hasWeight ? Number((20 * weight).toFixed(2)) : null;
  const isExpress = serviceType === 'express';

  useEffect(() => {
    let ignore = false;

    async function loadHubs() {
      try {
        const body = await apiRequest('/hubs');
        if (!ignore) setHubs(body.data);
      } catch {
        if (!ignore) setError('Unable to load hubs. Please refresh the page.');
      } finally {
        if (!ignore) setHubsLoading(false);
      }
    }

    loadHubs();
    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const body = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: { originHubId, destinationCity, weightKg: weight, serviceType },
      });
      setBookedParcel(body.data);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.status ? err.message : 'Cannot reach the server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="book-layout">
      <section className="card">
        <h1>Book a Parcel</h1>
        <p className="muted page-subtitle">Tell us where it is going and how much it weighs.</p>

        {bookedParcel && (
          <p className="alert alert-success">
            Parcel booked. Tracking ID: <strong>{bookedParcel.trackingId}</strong> (charge ₹
            {bookedParcel.charge}). <Link to="/my-parcels">View my parcels</Link>
          </p>
        )}
        {error && <p className="alert alert-error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <label>
            Origin hub
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              <option value="">{hubsLoading ? 'Loading hubs…' : 'Select a hub'}</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {hub.name} - {hub.city}
                  {hub.isOperational ? '' : ' (not operational)'}
                </option>
              ))}
            </select>
          </label>

          <label>
            Destination city
            <input
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Surat"
              required
            />
          </label>

          <div className="form-row">
            <label>
              Weight (kg)
              <input
                type="number"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                min="0.1"
                max="30"
                step="0.1"
                placeholder="0.1 - 30"
                required
              />
            </label>

            <label>
              Service type
              <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </label>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Booking…' : 'Book Parcel'}
          </button>
        </form>
      </section>

      <aside className="card summary-card">
        <h2>Charge summary</h2>

        <dl className="summary-rows">
          <div>
            <dt>Base charge</dt>
            <dd>₹50</dd>
          </div>
          <div>
            <dt>Weight ({hasWeight ? `${weight} kg` : '— kg'} × ₹20)</dt>
            <dd>{hasWeight ? `₹${weightCharge}` : '—'}</dd>
          </div>
          <div>
            <dt>Service</dt>
            <dd>{isExpress ? 'Express × 1.5' : 'Standard × 1'}</dd>
          </div>
        </dl>

        <p className="estimate">Estimated charge: ₹{estimate ?? '___'}</p>

        <p className="muted summary-note">
          Rounded to the nearest rupee. The final charge is calculated by the server when you book.
        </p>
      </aside>
    </div>
  );
}
