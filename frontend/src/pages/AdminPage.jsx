import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { apiRequest } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function AdminPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [people, shipments] = await Promise.all([
          apiRequest('/auth/customers', { token }),
          apiRequest('/parcels', { token }),
        ]);
        if (ignore) return;
        setCustomers(people.data);
        setParcels(shipments.data);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (!ignore) setError(err.status ? err.message : 'Cannot reach the server.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const agents = customers.filter((person) => person.role === 'agent').length;
  const admins = customers.filter((person) => person.role === 'admin').length;

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Admin</h1>
          <p className="muted page-subtitle">Every account and every parcel on SwiftParcel.</p>
        </div>
      </div>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p className="loading">Loading the admin overview…</p>}

      {!loading && !error && (
        <>
          <div className="stats">
            <div className="stat">
              <span className="stat-value">{customers.length}</span>
              <span className="stat-label">Accounts</span>
            </div>
            <div className="stat">
              <span className="stat-value">{agents}</span>
              <span className="stat-label">Agents</span>
            </div>
            <div className="stat">
              <span className="stat-value">{admins}</span>
              <span className="stat-label">Admins</span>
            </div>
            <div className="stat">
              <span className="stat-value">{parcels.length}</span>
              <span className="stat-label">Parcels</span>
            </div>
          </div>

          <div className="card">
            <h2>Accounts</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((person) => (
                    <tr key={person._id}>
                      <td>{person.name}</td>
                      <td>{person.email}</td>
                      <td>{person.phone || '—'}</td>
                      <td className="capitalise">{person.role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h2>Parcels</h2>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Customer</th>
                    <th>Destination</th>
                    <th>Status</th>
                    <th>Charge</th>
                  </tr>
                </thead>
                <tbody>
                  {parcels.map((parcel) => (
                    <tr key={parcel._id}>
                      <td>{parcel.trackingId}</td>
                      <td>{parcel.customerId?.email || '—'}</td>
                      <td>{parcel.destinationCity}</td>
                      <td>{parcel.status}</td>
                      <td>₹{parcel.charge}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
