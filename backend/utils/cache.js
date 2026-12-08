const NodeCache = require('node-cache');

// One shared in-memory cache for the whole process.
// stdTTL: entries expire after 60 seconds.
// useClones:false returns the stored object itself instead of a deep copy;
// this is safe because cached data is only read, never modified.
const cache = new NodeCache({ stdTTL: 60, useClones: false });

module.exports = cache;
