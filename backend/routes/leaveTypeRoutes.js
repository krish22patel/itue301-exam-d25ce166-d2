const express = require('express');
const router = express.Router();
const leaveTypeController = require('../controllers/leaveTypeController');

router.get('/', leaveTypeController.getLeaveTypes);

module.exports = router;
