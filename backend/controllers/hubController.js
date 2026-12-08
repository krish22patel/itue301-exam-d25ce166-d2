const Hub = require('../models/Hub');
const cache = require('../utils/cache');
const asyncHandler = require('../utils/asyncHandler');
const httpError = require('../utils/httpError');

// One key for the whole list, so invalidation is a single cache.del().
const HUBS_CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs
const listHubs = asyncHandler(async (req, res) => {
  let hubs = cache.get(HUBS_CACHE_KEY);

  if (hubs !== undefined) {
    res.set('X-Cache', 'HIT');
  } else {
    hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
  }

  res.status(200).json({ success: true, count: hubs.length, data: hubs });
});

// PATCH /api/v1/hubs/:id  (agent) - flips isOperational
const toggleHub = asyncHandler(async (req, res, next) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) {
    return next(httpError(404, 'Hub not found'));
  }

  hub.isOperational = !hub.isOperational;
  await hub.save();

  // The cached list is now stale: drop it so the next GET is a MISS.
  cache.del(HUBS_CACHE_KEY);

  res.status(200).json({ success: true, data: hub });
});

module.exports = { listHubs, toggleHub };
