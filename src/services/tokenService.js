const jwt = require('jsonwebtoken');
const RefreshToken = require('../models/RefreshToken');

function parseMs(expr) {
  const map = { m: 60 * 1000, h: 60 * 60 * 1000, d: 24 * 60 * 60 * 1000 };
  const match = /^(\d+)([mhd])$/.exec(expr || '7d');
  if (!match) return 7 * 24 * 60 * 60 * 1000;
  return Number(match[1]) * map[match[2]];
}

exports.generateAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), role: user.role?.slug || '' }, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m'
  });

exports.generateAndStoreRefreshToken = async (user) => {
  const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  });

  const expiresAt = new Date(Date.now() + parseMs(process.env.JWT_REFRESH_EXPIRES_IN || '7d'));

  await RefreshToken.create({ user: user._id, token, expiresAt });
  return token;
};

exports.verifyRefreshToken = async (token) => {
  const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  const persisted = await RefreshToken.findOne({ token, revoked: false });

  if (!persisted || persisted.expiresAt < new Date()) {
    throw new Error('Invalid refresh token');
  }

  return payload;
};

exports.revokeRefreshToken = async (token) => {
  await RefreshToken.findOneAndUpdate({ token }, { revoked: true });
};
