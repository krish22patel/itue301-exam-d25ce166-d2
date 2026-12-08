// Global logger: [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms]
// The line is printed on 'finish', i.e. once the response has been sent,
// so the status code is the final one.
function requestLogger(req, res, next) {
  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${elapsedMs.toFixed(2)} ms]`
    );
  });

  next();
}

module.exports = requestLogger;
