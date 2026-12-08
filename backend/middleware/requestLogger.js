const requestLogger = (req, res, next) => {
  const start = process.hrtime();

  res.on('finish', () => {
    const [seconds, nanoseconds] = process.hrtime(start);
    const responseTime = (seconds * 1000 + nanoseconds / 1e6).toFixed(2);

    const requestPath = req.originalUrl.split('?')[0];
    console.log(`[${req.method}] [${requestPath}] [${res.statusCode}] [${responseTime} ms]`);
  });

  next();
};

module.exports = requestLogger;
