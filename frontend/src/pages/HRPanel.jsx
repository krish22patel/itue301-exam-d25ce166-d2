import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Shield, CheckCircle, XCircle, AlertCircle, Users, CheckCircle2, Search } from 'lucide-react';

const HRPanel = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { token } = useContext(AuthContext);

  const fetchAllRequests = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/v1/leaves/all', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch HR leave management data');
      }

      const data = await response.json();
      if (data.success) {
        setRequests(data.data || []);
      }
    } catch (err) {
      setError(err.message || 'Server connection error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllRequests();
  }, [token]);

  // Handle Approve or Reject via PATCH /api/v1/leaves/:id/status
  const handleStatusChange = async (id, newStatus) => {
    setActionLoading(id);
    setMessage('');
    try {
      // Task 3: PATCH /leaves/:id/status accepts { status: 'approved' | 'rejected' }
      const response = await fetch(`/api/v1/leaves/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Failed to update status to ${newStatus}`);
      }

      setMessage(`Leave request status successfully updated to "${newStatus.toUpperCase()}".`);
      fetchAllRequests();
    } catch (err) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const filteredRequests = requests.filter((r) => {
    const name = r.employeeId?.name || '';
    const dept = r.employeeId?.department || '';
    const term = searchTerm.toLowerCase();
    return name.toLowerCase().includes(term) || dept.toLowerCase().includes(term);
  });

  const pendingCount = requests.filter((r) => r.status?.toLowerCase() === 'pending').length;
  const approvedCount = requests.filter((r) => r.status?.toLowerCase() === 'approved').length;

  return (
    <div className="main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <Shield size={32} style={{ color: '#ec4899' }} /> HR & Manager Dashboard
          </h1>
          <p className="page-subtitle">Review, manage, and authorize organization leave requests</p>
        </div>

        <button onClick={fetchAllRequests} className="btn btn-secondary">
          Refresh Database
        </button>
      </div>

      {/* HR Overview Stat Widgets */}
      <div className="stats-grid">
        <div className="stat-card" style={{ '--accent-color': '#ec4899' }}>
          <div>
            <span className="stat-title">Total Applications</span>
            <div className="stat-value">{requests.length}</div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(236, 72, 153, 0.15)', color: '#ec4899' }}>
            <Users size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-color': '#ffc107' }}>
          <div>
            <span className="stat-title">Action Required (Pending)</span>
            <div className="stat-value" style={{ color: '#ffc107' }}>
              {pendingCount}
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(255, 193, 7, 0.15)', color: '#ffc107' }}>
            <AlertCircle size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-color': '#28a745' }}>
          <div>
            <span className="stat-title">Approved Leave Days</span>
            <div className="stat-value" style={{ color: '#28a745' }}>
              {approvedCount}
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(40, 167, 69, 0.15)', color: '#28a745' }}>
            <CheckCircle2 size={24} />
          </div>
        </div>
      </div>

      {message && (
        <div className="alert-success" style={{ marginBottom: '1.5rem' }}>
          <CheckCircle size={20} />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="alert-error" style={{ marginBottom: '1.5rem' }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Filter / Search Bar */}
      <div
        style={{
          background: 'var(--card-bg)',
          border: '1px solid var(--card-border)',
          borderRadius: '16px',
          padding: '1rem 1.25rem',
          marginBottom: '1.75rem',
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ position: 'relative', flex: '1', minWidth: '260px' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Search employee name or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.6rem' }}
          />
          <Search
            size={18}
            style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
        </div>
        <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: '700' }}>
          Showing {filteredRequests.length} Requests
        </span>
      </div>

      {loading ? (
        <div className="spinner"></div>
      ) : filteredRequests.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', background: 'var(--card-bg)', borderRadius: '20px', border: '1px dashed var(--card-border)' }}>
          <Users size={52} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.4 }} />
          <h3>No Matching Applications</h3>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {filteredRequests.map((req) => (
            <div
              key={req._id}
              style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: '18px',
                padding: '1.5rem 1.75rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '1.25rem',
                transition: 'all 0.25s ease',
              }}
            >
              <div style={{ flex: '1', minWidth: '280px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', marginBottom: '0.4rem' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: '800',
                      color: 'white',
                      fontSize: '1rem',
                    }}
                  >
                    {req.employeeId?.name ? req.employeeId.name[0] : 'E'}
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#ffffff' }}>
                      {req.employeeId?.name || 'Employee'}
                    </h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: '600' }}>
                      {req.employeeId?.email} • {req.employeeId?.department} ({req.employeeId?.designation})
                    </p>
                  </div>
                </div>

                <div style={{ marginTop: '0.75rem', background: 'rgba(11, 17, 32, 0.6)', padding: '0.85rem 1.1rem', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                  <p style={{ fontSize: '0.92rem', color: '#e2e8f0' }}>
                    Requested <strong>{req.days} Days</strong> of{' '}
                    <span style={{ color: '#a855f7', fontWeight: '800' }}>{req.leaveTypeId?.name || 'Leave'}</span> from{' '}
                    <strong>{formatDate(req.fromDate)}</strong> to <strong>{formatDate(req.toDate)}</strong>
                  </p>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.35rem', fontStyle: 'italic' }}>
                    Reason: "{req.reason || 'No reason provided'}"
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
                <span className={`status-badge ${req.status?.toLowerCase()}`}>
                  {req.status}
                </span>

                {req.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '0.65rem' }}>
                    <button
                      onClick={() => handleStatusChange(req._id, 'approved')}
                      className="btn btn-success"
                      disabled={actionLoading === req._id}
                    >
                      <CheckCircle size={18} /> Approve
                    </button>
                    <button
                      onClick={() => handleStatusChange(req._id, 'rejected')}
                      className="btn btn-danger"
                      disabled={actionLoading === req._id}
                    >
                      <XCircle size={18} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HRPanel;
