const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const calculateCharge = require('../utils/charge');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

// A parcel may only move one step forward along this list.
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

// e.g. SP1765180800000042 -> "SP" + millisecond timestamp + 3 random digits
function generateTrackingId() {
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `SP${Date.now()}${random}`;
}

// POST /api/v1/parcels  (customer) - body already checked by validateParcel
const createParcel = asyncHandler(async (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

  const hub = await Hub.findById(originHubId);
  if (!hub) {
    return next(httpError(400, 'Origin hub does not exist'));
  }
  if (!hub.isOperational) {
    return next(httpError(400, 'Origin hub is not operational'));
  }

  const customer = await Customer.findById(req.user.id);
  if (!customer) {
    return next(httpError(401, 'Account no longer exists'));
  }

  // charge and trackingId are always produced here; anything the client
  // sends for them (or for status) is ignored.
  const parcel = await Parcel.create({
    trackingId: generateTrackingId(),
    customerId: customer._id,
    originHubId: hub._id,
    destinationCity,
    weightKg,
    serviceType,
    charge: calculateCharge(weightKg, serviceType),
  });

  // Fire-and-forget: the listener does its 2-second work in the background,
  // so the 201 below is sent straight away.
  parcelEvents.emit('parcel-booked', {
    trackingId: parcel.trackingId,
    destinationCity: parcel.destinationCity,
    email: customer.email,
  });

  res.status(201).json({ success: true, message: 'Parcel booked', data: parcel });
});

// GET /api/v1/parcels  (admin) - every parcel, not only the caller's own.
const listAllParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find()
    .sort({ createdAt: -1 })
    .populate('customerId', 'name email')
    .populate('originHubId', 'name city');

  res.status(200).json({ success: true, count: parcels.length, data: parcels });
});

// GET /api/v1/parcels/my  (customer)
const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .sort({ createdAt: -1 })
    .populate('originHubId', 'name city');

  res.status(200).json({ success: true, count: parcels.length, data: parcels });
});

// PATCH /api/v1/parcels/:id/cancel  (owner only)
const cancelParcel = asyncHandler(async (req, res, next) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return next(httpError(404, 'Parcel not found'));
  }
  if (parcel.customerId.toString() !== req.user.id) {
    return next(httpError(403, 'You can cancel only your own parcels'));
  }
  if (parcel.status !== 'booked') {
    return next(httpError(400, `A parcel that is ${parcel.status} cannot be cancelled`));
  }

  parcel.status = 'cancelled';
  await parcel.save();
  await parcel.populate('originHubId', 'name city');

  res.status(200).json({ success: true, message: 'Parcel cancelled', data: parcel });
});

// PATCH /api/v1/parcels/:id/status  (agent) - body: { "status": "<next status>" }
const updateParcelStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body || {};
  if (!FLOW.includes(status)) {
    return next(httpError(400, `status must be one of: ${FLOW.join(', ')}`));
  }

  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) {
    return next(httpError(404, 'Parcel not found'));
  }

  const currentIndex = FLOW.indexOf(parcel.status); // -1 for a cancelled parcel
  const newIndex = FLOW.indexOf(status);

  if (currentIndex === -1) {
    return next(httpError(400, 'A cancelled parcel cannot be moved'));
  }
  // Only the very next step is accepted: no backward moves, no skipping.
  if (newIndex !== currentIndex + 1) {
    return next(httpError(400, `Cannot move a parcel from ${parcel.status} to ${status}`));
  }

  parcel.status = status;
  await parcel.save();

  res.status(200).json({ success: true, message: `Parcel is now ${status}`, data: parcel });
});

module.exports = { createParcel, listAllParcels, getMyParcels, cancelParcel, updateParcelStatus };
