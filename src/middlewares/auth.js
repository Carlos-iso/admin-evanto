const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    const bearerToken = header && header.startsWith('Bearer ') ? header.split(' ')[1] : null;
    const token = bearerToken || req.cookies.accessToken;

    if (!token) {
      return next(new ApiError(401, 'Unauthorized'));
    }

    const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(payload.sub).populate({
      path: 'role',
      populate: { path: 'permissions' }
    });

    if (!user || !user.isActive) {
      return next(new ApiError(401, 'Invalid or inactive user'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid token'));
  }
}

function requirePermission(permissionSlug) {
  return (req, res, next) => {
    const permissions = req.user?.role?.permissions?.map((p) => p.slug) || [];
    if (!permissions.includes(permissionSlug)) {
      throw new ApiError(403, 'Forbidden: insufficient permissions');
    }
    next();
  };
}

function requireWebAuth(req, res, next) {
  authenticate(req, res, (err) => {
    if (err) return res.redirect('/admin/login');
    return next();
  });
}

module.exports = {
  authenticate,
  requirePermission,
  requireWebAuth
};
