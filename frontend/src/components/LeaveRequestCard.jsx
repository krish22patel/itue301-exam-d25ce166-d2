import React from 'react';
import { Calendar, Clock, FileText, CheckCircle2, XCircle, AlertCircle, HelpCircle } from 'lucide-react';

const LeaveRequestCard = ({ fromDate, toDate, days, leaveType, reason, status }) => {
  // Color mapping per exam hint:
  // const colors = { pending:'#FFC107', approved:'#28A745', rejected:'#DC3545' }
  const colors = {
    pending: '#FFC107',
    approved: '#28A745',
    rejected: '#DC3545',
    cancelled: '#6C757D',
  };

  const currentStatus = status?.toLowerCase() || 'pending';
  const statusColor = colors[currentStatus] || '#6C757D';

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const d = new Date(dateString);
      return d.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch (e) {
      return dateString;
    }
  };

  const leaveTypeName = typeof leaveType === 'object' ? leaveType?.name : leaveType;

  const getStatusIcon = () => {
    switch (currentStatus) {
      case 'approved':
        return <CheckCircle2 size={14} />;
      case 'rejected':
        return <XCircle size={14} />;
      case 'pending':
        return <AlertCircle size={14} />;
      default:
        return <HelpCircle size={14} />;
    }
  };

  return (
    <div className="card">
      {/* Top Bar: Leave Type & Status Badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(168, 85, 247, 0.2) 100%)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#818cf8',
              fontWeight: '800',
              fontSize: '1.1rem',
            }}
          >
            {leaveTypeName ? leaveTypeName[0] : 'L'}
          </div>
          <div>
            <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', fontWeight: '700' }}>
              Category
            </span>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#ffffff', lineHeight: 1.2 }}>
              {leaveTypeName || 'General Leave'}
            </h3>
          </div>
        </div>

        {/* Status Pill Badge */}
        <span
          className={`status-badge ${currentStatus}`}
          style={{
            borderColor: `${statusColor}50`,
            backgroundColor: `${statusColor}18`,
            color: statusColor,
          }}
        >
          {getStatusIcon()}
          {status}
        </span>
      </div>

      {/* Date Range Box */}
      <div
        style={{
          background: 'rgba(11, 17, 32, 0.7)',
          border: '1px solid var(--card-border)',
          borderRadius: '12px',
          padding: '0.9rem 1.1rem',
          marginBottom: '1.25rem',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '0.75rem',
        }}
      >
        <div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Calendar size={12} /> From Date
          </span>
          <p style={{ fontWeight: '700', fontSize: '0.88rem', color: '#f1f5f9', marginTop: '0.15rem' }}>
            {formatDate(fromDate)}
          </p>
        </div>

        <div>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Calendar size={12} /> To Date
          </span>
          <p style={{ fontWeight: '700', fontSize: '0.88rem', color: '#f1f5f9', marginTop: '0.15rem' }}>
            {formatDate(toDate)}
          </p>
        </div>
      </div>

      {/* Duration Badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.9rem' }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Clock size={14} style={{ color: '#818cf8' }} /> Duration
        </span>
        <span
          style={{
            background: 'rgba(99, 102, 241, 0.15)',
            color: '#a5b4fc',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            padding: '0.2rem 0.65rem',
            borderRadius: '12px',
            fontSize: '0.82rem',
            fontWeight: '800',
          }}
        >
          {days} {days === 1 ? 'Day' : 'Days'}
        </span>
      </div>

      {/* Reason Description */}
      <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '0.85rem' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
          <FileText size={13} /> Reason
        </span>
        <p style={{ fontSize: '0.88rem', color: '#cbd5e1', lineHeight: '1.4', fontStyle: reason ? 'normal' : 'italic' }}>
          {reason || 'No specific details provided.'}
        </p>
      </div>
    </div>
  );
};

export default LeaveRequestCard;
