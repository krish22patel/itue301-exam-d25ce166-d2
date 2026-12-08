// Builds an Error carrying an HTTP status code. Controllers pass it to next()
// and the global error handler turns it into a JSON response.
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

module.exports = httpError;
