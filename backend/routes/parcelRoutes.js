const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');
const {
  createParcel,
  listAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');

const router = express.Router();

// Every parcel route needs a valid token.
router.use(authGuard);

router.post('/', authorize('customer'), validateParcel, createParcel);
router.get('/', authorize('admin'), listAllParcels);
router.get('/my', authorize('customer'), getMyParcels);
router.patch('/:id/cancel', cancelParcel); // ownership is checked in the controller
router.patch('/:id/status', authorize('agent'), updateParcelStatus);

module.exports = router;
