const bcrypt = require('bcryptjs');
const ApiError = require('../utils/ApiError');
const User = require('../models/User');

exports.getProfile = async (id) => {
  const user = await User.findById(id).populate('role', 'name slug');
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

exports.updateProfile = async (id, payload) => {
  const user = await User.findByIdAndUpdate(id, payload, { new: true, runValidators: true }).populate('role', 'name slug');
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

exports.changePassword = async (id, currentPassword, newPassword) => {
  const user = await User.findById(id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) throw new ApiError(400, 'Current password is incorrect');

  user.password = newPassword;
  await user.save();
  return true;
};
