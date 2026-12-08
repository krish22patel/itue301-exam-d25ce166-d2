// Wraps an async route handler so a rejected promise reaches the global
// error handler instead of becoming an unhandled rejection.
function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
