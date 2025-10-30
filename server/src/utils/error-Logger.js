module.exports = function errorLogger(err, req, res, next) {
  console.error(`[${new Date().toISOString()}] Error:`, err.stack || err);
  next(err);
};
