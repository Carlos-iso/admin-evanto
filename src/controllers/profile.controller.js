const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const profileService = require('../services/profileService');
const { logAction } = require('../services/logService');

exports.getProfile = catchAsync(async (req, res) => {
  const data = await profileService.getProfile(req.user._id);
  success(res, data, 'Profile fetched');
});

exports.updateProfile = catchAsync(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.avatar = `/${process.env.UPLOAD_DIR || 'uploads'}/${req.file.filename}`;

  const data = await profileService.updateProfile(req.user._id, payload);

  await logAction({
    actor: req.user._id,
    action: 'profile.update',
    targetType: 'User',
    targetId: req.user._id.toString(),
    req
  });

  success(res, data, 'Profile updated');
});

exports.changePassword = catchAsync(async (req, res) => {
  await profileService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);

  await logAction({
    actor: req.user._id,
    action: 'profile.change_password',
    targetType: 'User',
    targetId: req.user._id.toString(),
    req
  });

  success(res, null, 'Password changed successfully');
});
