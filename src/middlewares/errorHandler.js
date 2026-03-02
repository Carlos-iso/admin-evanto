const { error } = require('../utils/apiResponse');

module.exports = function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  if (req.originalUrl.startsWith('/admin')) {
    return res.status(statusCode).render('auth/error', {
      title: 'Error',
      error: { statusCode, message }
    });
  }

  return error(res, message, statusCode, err.details || null);
};
