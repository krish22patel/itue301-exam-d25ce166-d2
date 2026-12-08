import Icon from './Icon.jsx';

// Colour-map object: status -> badge colour.
const STATUS_COLOURS = {
  booked: '#2563eb', // blue
  'in-transit': '#ea580c', // orange
  'out-for-delivery': '#7c3aed', // purple
  delivered: '#16a34a', // green
  cancelled: '#6b7280', // grey
};

// The delivery journey, in order, with the label shown under each step.
const STEPS = [
  { status: 'booked', label: 'Booked' },
  { status: 'in-transit', label: 'In transit' },
  { status: 'out-for-delivery', label: 'Out for delivery' },
  { status: 'delivered', label: 'Delivered' },
];

// Presentational component: it only shows the data it is given and reports
// a click through onCancel. It never calls the API itself.
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  // Position of this parcel on the journey; -1 for a cancelled parcel.
  const currentStep = STEPS.findIndex((step) => step.status === status);

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3>{trackingId}</h3>
        </div>
        {serviceType === 'express' && (
          <span className="express-tag">
            <Icon name="bolt" size={12} />
            EXPRESS
          </span>
        )}
      </div>

      <dl className="parcel-details">
        <div>
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div>
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div>
          <dt>Service</dt>
          <dd className="capitalise">{serviceType}</dd>
        </div>
        <div>
          <dt>Charge</dt>
          <dd>₹{charge}</dd>
        </div>
      </dl>

      {status === 'cancelled' ? (
        <p className="tracker-cancelled">This shipment was cancelled.</p>
      ) : (
        <ol className="tracker">
          {STEPS.map((step, index) => (
            <li key={step.status} className={index <= currentStep ? 'done' : ''}>
              {step.label}
            </li>
          ))}
        </ol>
      )}

      <div className="parcel-card-footer">
        <span className="status-pill" style={{ backgroundColor: STATUS_COLOURS[status] }}>
          {status}
        </span>

        {status === 'booked' && (
          <button type="button" className="btn btn-danger btn-small" onClick={() => onCancel(trackingId)}>
            Cancel
          </button>
        )}
      </div>
    </article>
  );
}
