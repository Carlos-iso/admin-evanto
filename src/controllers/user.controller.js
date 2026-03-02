const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const userService = require('../services/userService');
const { logAction } = require('../services/logService');

exports.listUsers = catchAsync(async (req, res) => {
  const data = await userService.listUsers(req.query);
  success(res, data, 'Users fetched');
});

exports.getUser = catchAsync(async (req, res) => {
  const data = await userService.getUserById(req.params.id);
  success(res, data, 'User fetched');
});

exports.createUser = catchAsync(async (req, res) => {
  const payload = {
    ...req.body,
    avatar: req.file ? `/${process.env.UPLOAD_DIR || 'uploads'}/${req.file.filename}` : ''
  };
  const data = await userService.createUser(payload);
  await logAction({
    actor: req.user._id,
    action: 'users.create',
    targetType: 'User',
    targetId: data._id.toString(),
    metadata: { email: data.email },
    req
  });
  success(res, data, 'User created', 201);
});

exports.updateUser = catchAsync(async (req, res) => {
  const payload = { ...req.body };
  if (req.file) payload.avatar = `/${process.env.UPLOAD_DIR || 'uploads'}/${req.file.filename}`;

  const data = await userService.updateUser(req.params.id, payload);
  await logAction({
    actor: req.user._id,
    action: 'users.update',
    targetType: 'User',
    targetId: data._id.toString(),
    req
  });
  success(res, data, 'User updated');
});

exports.deleteUser = catchAsync(async (req, res) => {
  await userService.deleteUser(req.params.id);
  await logAction({
    actor: req.user._id,
    action: 'users.delete',
    targetType: 'User',
    targetId: req.params.id,
    req
  });
  success(res, null, 'User deleted');
});
