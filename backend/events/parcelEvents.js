const EventEmitter = require('events');

class ParcelEvents extends EventEmitter {}

// A single shared instance: the controller that emits and the listener that
// subscribes must use the same object, and require() caches this module.
module.exports = new ParcelEvents();
