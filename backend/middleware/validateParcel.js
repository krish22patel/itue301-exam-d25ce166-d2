const SERVICE_TYPES = ['standard', 'express'];

// Rejects a bad POST /parcels body with 400 before any database call.
// Range checks on weight (0.1 - 30 kg) are left to the Mongoose schema.
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body || {};
  const errors = [];

  if (typeof originHubId !== 'string' || originHubId.trim() === '') {
    errors.push('originHubId is required');
  }
  if (typeof destinationCity !== 'string' || destinationCity.trim() === '') {
    errors.push('destinationCity must be a non-empty string');
  }
  if (typeof weightKg !== 'number' || !Number.isFinite(weightKg)) {
    errors.push('weightKg must be a number');
  }
  if (serviceType !== undefined && !SERVICE_TYPES.includes(serviceType)) {
    errors.push('serviceType must be standard or express');
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: 'Invalid parcel data', errors });
  }
  next();
}

module.exports = validateParcel;
