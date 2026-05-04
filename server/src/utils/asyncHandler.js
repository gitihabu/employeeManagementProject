/**
 * Express async helper.
 * Wraps async controller functions so thrown errors automatically go to the central error handler.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
