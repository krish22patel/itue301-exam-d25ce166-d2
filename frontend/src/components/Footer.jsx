import { useEffect, useState } from 'react';

import { apiRequest } from '../api.js';

const STATUS_TEXT = {
  checking: 'Checking service…',
  online: 'All systems operational',
  offline: 'Service unreachable',
};

// Site footer. On load it calls GET /health once, which confirms that the
// frontend can reach the API and that the API can reach MongoDB.
export default function Footer() {
  const [status, setStatus] = useState('checking'); // checking | online | offline

  useEffect(() => {
    let ignore = false;

    async function checkHealth() {
      try {
        await apiRequest('/health');
        if (!ignore) setStatus('online');
      } catch {
        if (!ignore) setStatus('offline');
      }
    }

    checkHealth();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <footer className="footer">
      <div className="footer-inner">
        <span>© 2026 SwiftParcel Couriers · Booking and tracking for regional deliveries</span>
        <span className="service-status">
          <span className={`status-dot status-dot-${status}`} />
          {STATUS_TEXT[status]}
        </span>
      </div>
    </footer>
  );
}
