import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import LeaveRequestCard from '../components/LeaveRequestCard';
import { ListFilter, RefreshCw, AlertTriangle, CalendarCheck, Clock, CheckCircle, XCircle, Award } from 'lucide-react';

const MyLeavesPage = () => {
  // Task 4: Maintain three states: leaves, loading, and error
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [leaveBalance, setLeaveBalance] = useState(0);

  // Client-side filter state
  const [statusFilter, setStatusFilter] = useState('All');

  const { employee, token } = useContext(AuthContext);

  const fetchMyLeaves = async () => {
    setLoading(true);
    setError(null);

    try {
      // Task 4: Retrieve employee requests using GET /api/v1/leaves/my, sending token in Authorization header
      const response = await fetch('/api/v1/leaves/my', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to load your leave history.');
      }

      const data = await response.json();

      if (data.success) {
        setLeaves(data.data || []);
        if (data.leaveBalance !== undefined) {
          setLeaveBalance(data.leaveBalance);
        }
      } else {
        throw new Error('Failed to load your leave history.');
      }
    } catch (err) {
      setError('Failed to load your leave history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, [token]);

  // Task 4: Client-side status filter dropdown that filters already-fetched array without triggering new API request
  const filteredLeaves = leaves.filter((leave) => {
    if (statusFilter === 'All') return true;
    return leave.status?.toLowerCase() === statusFilter.toLowerCase();
  });

  // Calculate summary metrics
  const pendingCount = leaves.filter((l) => l.status?.toLowerCase() === 'pending').length;
  const approvedCount = leaves.filter((l) => l.status?.toLowerCase() === 'approved').length;
  const rejectedCount = leaves.filter((l) => l.status?.toLowerCase() === 'rejected').length;

  return (
    <div className="main-content">
      {/* Task 2 requirement: Read employee from context and display "Welcome, [Name]" at the top */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {employee?.name || 'Employee'}</h1>
          <p className="page-subtitle">
            {employee?.department} Department • {employee?.designation}
          </p>
        </div>

        <button onClick={fetchMyLeaves} className="btn btn-secondary">
          <RefreshCw size={16} /> Refresh Records
        </button>
      </div>

      {/* Metric Stat Cards Dashboard */}
      <div className="stats-grid">
        <div className="stat-card" style={{ '--accent-color': '#818cf8' }}>
          <div>
            <span className="stat-title">Leave Quota Available</span>
            <div className="stat-value" style={{ color: '#818cf8' }}>
              {leaveBalance} <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Days</span>
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.15)' }}>
            <Award size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-color': '#ffc107' }}>
          <div>
            <span className="stat-title">Pending Review</span>
            <div className="stat-value" style={{ color: '#ffc107' }}>
              {pendingCount}
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(255, 193, 7, 0.15)' }}>
            <Clock size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-color': '#28a745' }}>
          <div>
            <span className="stat-title">Approved Applications</span>
            <div className="stat-value" style={{ color: '#28a745' }}>
              {approvedCount}
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(40, 167, 69, 0.15)' }}>
            <CheckCircle size={24} />
          </div>
        </div>

        <div className="stat-card" style={{ '--accent-color': '#dc3545' }}>
          <div>
            <span className="stat-title">Rejected / Cancelled</span>
            <div className="stat-value" style={{ color: '#dc3545' }}>
              {rejectedCount}
            </div>
          </div>
          <div className="stat-icon-wrapper" style={{ background: 'rgba(220, 53, 69, 0.15)' }}>
            <XCircle size={24} />
          </div>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          background: 'var(--card-bg)',
          padding: '1.1rem 1.5rem',
          borderRadius: '16px',
          border: '1px solid var(--card-border)',
          marginBottom: '1.75rem',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '10px',
              background: 'rgba(99, 102, 241, 0.15)',
              color: '#818cf8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CalendarCheck size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.05rem', fontWeight: '800' }}>My Leave History</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Showing {filteredLeaves.length} of {leaves.length} applications
            </span>
          </div>
        </div>

        {/* Task 4: Client-side status filter dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <ListFilter size={18} style={{ color: 'var(--text-muted)' }} />
          <label htmlFor="status-filter" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: '700' }}>
            Filter Status:
          </label>
          <select
            id="status-filter"
            className="form-select"
            style={{ width: 'auto', padding: '0.5rem 1.2rem', fontSize: '0.9rem' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Requests</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* State 1: Display loading indicator while request is in progress */}
      {loading && (
        <div style={{ textAlign: 'center', padding: '4rem 0' }}>
          <div className="spinner"></div>
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', fontWeight: '600' }}>Fetching your leave records...</p>
        </div>
      )}

      {/* State 2: Display "Failed to load your leave history." if server returns a non-200 status */}
      {!loading && error && (
        <div className="alert-error">
          <AlertTriangle size={22} />
          <span style={{ fontWeight: '600', fontSize: '1rem' }}>{error}</span>
        </div>
      )}

      {/* State 3: Render leaves using LeaveRequestCard after successful request */}
      {!loading && !error && filteredLeaves.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '4rem 1.5rem',
            background: 'var(--card-bg)',
            borderRadius: '20px',
            border: '1px dashed var(--card-border)',
          }}
        >
          <CalendarCheck size={52} style={{ color: 'var(--text-muted)', marginBottom: '1rem', opacity: 0.4 }} />
          <h3 style={{ fontSize: '1.25rem', fontWeight: '700' }}>No Leave Applications Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.95rem' }}>
            {statusFilter !== 'All'
              ? `There are no leave requests with status "${statusFilter}".`
              : 'You have not submitted any leave applications yet.'}
          </p>
        </div>
      )}

      {!loading && !error && filteredLeaves.length > 0 && (
        <div className="card-grid">
          {filteredLeaves.map((leave) => (
            <LeaveRequestCard
              key={leave._id}
              fromDate={leave.fromDate}
              toDate={leave.toDate}
              days={leave.days}
              leaveType={leave.leaveTypeId}
              reason={leave.reason}
              status={leave.status}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyLeavesPage;
