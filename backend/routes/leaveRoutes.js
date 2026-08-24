const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const authGuard = require('../middleware/authGuard');

// All leave routes require authGuard
router.use(authGuard);

router.post('/', leaveController.applyLeave);
router.get('/my', leaveController.getMyLeaves);
router.get('/all', leaveController.getAllLeaves);
router.patch('/:id/status', leaveController.updateLeaveStatus);

module.exports = router;
