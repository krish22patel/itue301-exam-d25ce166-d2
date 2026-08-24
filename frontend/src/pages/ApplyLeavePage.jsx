import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FilePlus, AlertCircle, CheckCircle, Clock, Info, ShieldCheck, Sparkles } from 'lucide-react';

const ApplyLeavePage = () => {
  // useState hooks for managing form state
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [selectedLeaveType, setSelectedLeaveType] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [computedDays, setComputedDays] = useState(0);

  const [loading, setLoading] = useState(false);
  const [typesLoading, setTypesLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { token, employee } = useContext(AuthContext);
  const navigate = useNavigate();

  // Fetch available leave types from public endpoint GET /api/v1/leave-types
  useEffect(() => {
    const fetchLeaveTypes = async () => {
      try {
        const response = await fetch('/api/v1/leave-types');
        const data = await response.json();
        if (data.success && data.data.length > 0) {
          setLeaveTypes(data.data);
          setSelectedLeaveType(data.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to fetch leave types', err);
      } finally {
        setTypesLoading(false);
      }
    };

    fetchLeaveTypes();
  }, []);

  // Compute number of days meaningfully whenever fromDate or toDate changes
  useEffect(() => {
    if (fromDate && toDate) {
      const start = new Date(fromDate);
      const end = new Date(toDate);

      if (end >= start) {
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setComputedDays(diffDays);
      } else {
        setComputedDays(0);
      }
    } else {
      setComputedDays(0);
    }
  }, [fromDate, toDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedLeaveType) {
      setError('Please select a valid leave type.');
      return;
    }

    if (computedDays <= 0) {
      setError('Invalid date range. To Date must be on or after From Date.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/v1/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          leaveTypeId: selectedLeaveType,
          fromDate,
          toDate,
          days: computedDays,
          reason,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        // Displays validation error (e.g. insufficient leave balance)
        throw new Error(data.message || 'Failed to submit leave request');
      }

      setSuccess('Leave request submitted successfully! Redirecting to My Leaves...');
      setTimeout(() => {
        navigate('/my-leaves');
      }, 1500);
    } catch (err) {
      setError(err.message || 'An error occurred while submitting.');
    } finally {
      setLoading(false);
    }
  };

  const selectedTypeObject = leaveTypes.find((t) => t._id === selectedLeaveType);

  return (
    <div className="main-content">
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <FilePlus size={32} style={{ color: '#818cf8' }} /> Apply for Leave
          </h1>
          <p className="page-subtitle">Submit your formal leave request for manager & HR review</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Left Panel: Information & Rules */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div
            style={{
              background: 'var(--card-bg)',
              border: '1px solid var(--card-border)',
              borderRadius: '20px',
              padding: '1.75rem',
            }}
          >
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#818cf8' }}>
              <Sparkles size={20} /> Leave Policy Quotas
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {leaveTypes.map((type) => (
                <div
                  key={type._id}
                  style={{
                    background: 'rgba(11, 17, 32, 0.6)',
                    border: type._id === selectedLeaveType ? '1px solid rgba(99, 102, 241, 0.4)' : '1px solid var(--card-border)',
                    borderRadius: '12px',
                    padding: '0.85rem 1.1rem',
                    display: 'flex',
                    justify: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ fontWeight: '700', fontSize: '0.92rem', color: type._id === selectedLeaveType ? '#a5b4fc' : '#e2e8f0' }}>
                    {type.name} Leave
                  </span>
                  <span
                    style={{
                      background: 'rgba(99, 102, 241, 0.15)',
                      color: '#818cf8',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '8px',
                      fontSize: '0.8rem',
                      fontWeight: '800',
                    }}
                  >
                    {type.maxDaysPerYear} Days/Year
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              background: 'rgba(99, 102, 241, 0.08)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              borderRadius: '20px',
              padding: '1.5rem',
            }}
          >
            <h4 style={{ fontSize: '0.95rem', fontWeight: '800', color: '#a5b4fc', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShieldCheck size={18} /> Automatic Validation
            </h4>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              Your requested leave duration is automatically checked against your remaining balance of <strong>{employee?.leaveBalance || 20} days</strong> before submission.
            </p>
          </div>
        </div>

        {/* Right Panel: Leave Form */}
        <div>
          <div
            className="form-container"
            style={{ margin: 0, maxWidth: '100%' }}
          >
            {error && (
              <div className="alert-error">
                <AlertCircle size={22} />
                <span style={{ fontWeight: '600' }}>{error}</span>
              </div>
            )}

            {success && (
              <div className="alert-success">
                <CheckCircle size={22} />
                <span style={{ fontWeight: '600' }}>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              {/* Leave Type Select */}
              <div className="form-group">
                <label className="form-label">Category / Leave Type</label>
                {typesLoading ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Loading categories...</p>
                ) : (
                  <select
                    className="form-select"
                    value={selectedLeaveType}
                    onChange={(e) => setSelectedLeaveType(e.target.value)}
                    required
                  >
                    {leaveTypes.map((type) => (
                      <option key={type._id} value={type._id}>
                        {type.name} (Max {type.maxDaysPerYear} days/year)
                      </option>
                    ))}
                  </select>
                )}
                {selectedTypeObject && (
                  <p style={{ fontSize: '0.8rem', color: '#a855f7', marginTop: '0.4rem', fontWeight: '600' }}>
                    Category Selected: {selectedTypeObject.name} • Annual Limit: {selectedTypeObject.maxDaysPerYear} Days
                  </p>
                )}
              </div>

              {/* Dates grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">From Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">To Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Computed Days Banner (Task 2 Requirement) */}
              <div
                style={{
                  background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)',
                  border: '1px solid rgba(99, 102, 241, 0.35)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#818cf8' }}>
                  <Clock size={20} />
                  <span style={{ fontSize: '0.92rem', fontWeight: '700' }}>Calculated Duration:</span>
                </div>
                <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#ffffff' }}>
                  {computedDays} {computedDays === 1 ? 'Day' : 'Days'}
                </span>
              </div>

              {/* Reason */}
              <div className="form-group">
                <label className="form-label">Reason for Application</label>
                <textarea
                  className="form-textarea"
                  rows={4}
                  placeholder="Provide a detailed explanation for your leave request (max 500 characters)..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  maxLength={500}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem', fontSize: '1rem' }}
                disabled={loading || computedDays <= 0}
              >
                {loading ? 'Submitting Leave Application...' : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyLeavePage;
