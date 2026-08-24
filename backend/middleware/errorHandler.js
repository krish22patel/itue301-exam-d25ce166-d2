const errorHandler = (err, req, res, next) => {
  console.error('API Error:', err.message || err);

  const statusCode = err.statusCode || res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode).json({
    success: false,
    error: err.name || 'ServerError',
    message: err.message || 'An internal server error occurred',
  });
};

module.exports = errorHandler;
