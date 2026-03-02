const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');
const Role = require('../models/Role');
const PasswordResetToken = require('../models/PasswordResetToken');
const { generateRandomToken } = require('../utils/token');
const {
  generateAccessToken,
  generateAndStoreRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken
} = require('./tokenService');
const { logAction } = require('./logService');

exports.register = async (payload, req) => {
  const existing = await User.findOne({ email: payload.email.toLowerCase() });
  if (existing) throw new ApiError(409, 'Email already in use');

  const defaultRole = await Role.findOne({ slug: 'viewer' });
  if (!defaultRole) throw new ApiError(500, 'Default role not configured');

  const user = await User.create({
    name: payload.name,
    email: payload.email,
    password: payload.password,
    role: defaultRole._id
  });

  await logAction({
    actor: user._id,
    action: 'auth.register',
    targetType: 'User',
    targetId: user._id.toString(),
    req
  });

  return user;
};

exports.login = async ({ email, password }, req) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password').populate({
    path: 'role',
    populate: { path: 'permissions' }
  });

  if (!user || !user.isActive) throw new ApiError(401, 'Invalid credentials');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new ApiError(401, 'Invalid credentials');

  user.lastLoginAt = new Date();
  await user.save();

  const accessToken = generateAccessToken(user);
  const refreshToken = await generateAndStoreRefreshToken(user);

  await logAction({
    actor: user._id,
    action: 'auth.login',
    targetType: 'User',
    targetId: user._id.toString(),
    req
  });

  return {
    user,
    accessToken,
    refreshToken
  };
};

exports.refresh = async (token) => {
  if (!token) throw new ApiError(401, 'Refresh token is required');

  const payload = await verifyRefreshToken(token);
  const user = await User.findById(payload.sub).populate({
    path: 'role',
    populate: { path: 'permissions' }
  });

  if (!user || !user.isActive) throw new ApiError(401, 'User not available');

  await revokeRefreshToken(token);

  const accessToken = generateAccessToken(user);
  const refreshToken = await generateAndStoreRefreshToken(user);

  return { accessToken, refreshToken };
};

exports.logout = async (token, req) => {
  if (token) {
    await revokeRefreshToken(token);
  }

  await logAction({
    actor: req?.user?._id,
    action: 'auth.logout',
    targetType: 'User',
    targetId: req?.user?._id?.toString() || '',
    req
  });
};

exports.requestPasswordReset = async (email, req) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return { token: null };

  const token = generateRandomToken();

  await PasswordResetToken.create({
    user: user._id,
    token,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000)
  });

  await logAction({
    actor: user._id,
    action: 'auth.password_reset_request',
    targetType: 'User',
    targetId: user._id.toString(),
    req
  });

  return { token };
};

exports.resetPassword = async ({ token, newPassword }, req) => {
  const resetToken = await PasswordResetToken.findOne({ token, used: false });

  if (!resetToken || resetToken.expiresAt < new Date()) {
    throw new ApiError(400, 'Invalid or expired reset token');
  }

  const user = await User.findById(resetToken.user).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  user.password = newPassword;
  await user.save();

  resetToken.used = true;
  await resetToken.save();

  await logAction({
    actor: user._id,
    action: 'auth.password_reset',
    targetType: 'User',
    targetId: user._id.toString(),
    req
  });

  return true;
};
