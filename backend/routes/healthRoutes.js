const express = require('express');
const mongoose = require('mongoose');

const router = express.Router();

// GET /api/v1/health - reports whether the API is up and connected to MongoDB.
// readyState 1 means "connected"; anything else is reported as 503.
router.get('/', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    api: 'ok',
    database: dbConnected ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

module.exports = router;
