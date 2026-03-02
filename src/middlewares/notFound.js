module.exports = function notFound(req, res) {
  if (req.originalUrl.startsWith('/admin')) {
    return res.status(404).render('auth/error', {
      title: 'Not Found',
      error: { statusCode: 404, message: 'Page not found' }
    });
  }

  return res.status(404).json({ success: false, message: 'Route not found' });
};
