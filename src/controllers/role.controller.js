const catchAsync = require('../utils/catchAsync');
const { success } = require('../utils/apiResponse');
const rbacService = require('../services/rbacService');
const { logAction } = require('../services/logService');

exports.listRoles = catchAsync(async (req, res) => {
  const data = await rbacService.listRoles(req.query);
  success(res, data, 'Roles fetched');
});

exports.createRole = catchAsync(async (req, res) => {
  const data = await rbacService.createRole(req.body);
  await logAction({
    actor: req.user._id,
    action: 'roles.create',
    targetType: 'Role',
    targetId: data._id.toString(),
    req
  });
  success(res, data, 'Role created', 201);
});

exports.updateRole = catchAsync(async (req, res) => {
  const data = await rbacService.updateRole(req.params.id, req.body);
  await logAction({
    actor: req.user._id,
    action: 'roles.update',
    targetType: 'Role',
    targetId: data._id.toString(),
    req
  });
  success(res, data, 'Role updated');
});

exports.deleteRole = catchAsync(async (req, res) => {
  await rbacService.deleteRole(req.params.id);
  await logAction({
    actor: req.user._id,
    action: 'roles.delete',
    targetType: 'Role',
    targetId: req.params.id,
    req
  });
  success(res, null, 'Role deleted');
});
