const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const rbacService = require('../services/rbacService');
const { logAction } = require('../services/logService');

exports.listPermissions = catchAsync(async (req, res) => {
  const data = await rbacService.listPermissions(req.query);
  success(res, data, 'Permissions fetched');
});

exports.createPermission = catchAsync(async (req, res) => {
  const data = await rbacService.createPermission(req.body);
  await logAction({
    actor: req.user._id,
    action: 'permissions.create',
    targetType: 'Permission',
    targetId: data._id.toString(),
    req
  });
  success(res, data, 'Permission created', 201);
});

exports.updatePermission = catchAsync(async (req, res) => {
  const data = await rbacService.updatePermission(req.params.id, req.body);
  await logAction({
    actor: req.user._id,
    action: 'permissions.update',
    targetType: 'Permission',
    targetId: data._id.toString(),
    req
  });
  success(res, data, 'Permission updated');
});

exports.deletePermission = catchAsync(async (req, res) => {
  await rbacService.deletePermission(req.params.id);
  await logAction({
    actor: req.user._id,
    action: 'permissions.delete',
    targetType: 'Permission',
    targetId: req.params.id,
    req
  });
  success(res, null, 'Permission deleted');
});
