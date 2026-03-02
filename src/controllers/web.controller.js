const authService = require('../services/authService');
const userService = require('../services/userService');
const rbacService = require('../services/rbacService');
const profileService = require('../services/profileService');
const dashboardService = require('../services/dashboardService');
const { listLogs, logAction } = require('../services/logService');
const Role = require('../models/Role');
const Permission = require('../models/Permission');

function setAuthCookies(res, accessToken, refreshToken) {
  const secure = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, { httpOnly: true, sameSite: 'strict', secure });
  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'strict', secure });
}

function perms(req) {
  return req.user?.role?.permissions?.map((p) => p.slug) || [];
}

function viewData(req, data = {}) {
  return {
    title: data.title || 'Admin Panel',
    currentUser: req.user || null,
    currentPath: req.path,
    permissions: perms(req),
    message: req.query.message || '',
    error: req.query.error || '',
    ...data
  };
}

exports.renderLogin = (req, res) => {
  res.render('auth/login', { title: 'Admin Login', error: '', email: '' });
};

exports.handleLogin = async (req, res, next) => {
  try {
    const { user, accessToken, refreshToken } = await authService.login(req.body, req);
    setAuthCookies(res, accessToken, refreshToken);
    if (!user?.role) return res.redirect('/admin/login?error=Role not configured');
    return res.redirect('/admin/dashboard');
  } catch (error) {
    return res.status(401).render('auth/login', {
      title: 'Admin Login',
      error: error.message || 'Invalid credentials',
      email: req.body.email || ''
    });
  }
};

exports.handleLogout = async (req, res, next) => {
  try {
    await authService.logout(req.cookies.refreshToken, req);
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    return res.redirect('/admin/login');
  } catch (error) {
    return next(error);
  }
};

exports.renderDashboard = async (req, res, next) => {
  try {
    const dashboard = await dashboardService.getDashboardData();
    return res.render('dashboard/index', viewData(req, { title: 'Dashboard', dashboard }));
  } catch (error) {
    return next(error);
  }
};

exports.renderUsers = async (req, res, next) => {
  try {
    const data = await userService.listUsers(req.query);
    const roles = await Role.find().sort({ name: 1 });
    return res.render('users/index', viewData(req, { title: 'Users', data, roles, filters: req.query }));
  } catch (error) {
    return next(error);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      isActive: req.body.isActive === 'on' || req.body.isActive === true,
      avatar: req.file ? `/${process.env.UPLOAD_DIR || 'uploads'}/${req.file.filename}` : ''
    };

    const created = await userService.createUser(payload);
    await logAction({
      actor: req.user._id,
      action: 'users.create.web',
      targetType: 'User',
      targetId: created._id.toString(),
      req
    });
    return res.redirect('/admin/users?message=User created');
  } catch (error) {
    return next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const payload = {
      ...req.body,
      isActive: req.body.isActive === 'on' || req.body.isActive === 'true'
    };
    if (req.file) payload.avatar = `/${process.env.UPLOAD_DIR || 'uploads'}/${req.file.filename}`;

    await userService.updateUser(req.params.id, payload);
    await logAction({
      actor: req.user._id,
      action: 'users.update.web',
      targetType: 'User',
      targetId: req.params.id,
      req
    });
    return res.redirect('/admin/users?message=User updated');
  } catch (error) {
    return next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id);
    await logAction({
      actor: req.user._id,
      action: 'users.delete.web',
      targetType: 'User',
      targetId: req.params.id,
      req
    });
    return res.redirect('/admin/users?message=User deleted');
  } catch (error) {
    return next(error);
  }
};

exports.renderRoles = async (req, res, next) => {
  try {
    const data = await rbacService.listRoles(req.query);
    const permissions = await Permission.find().sort({ name: 1 });
    return res.render('roles/index', viewData(req, { title: 'Roles', data, permissions, filters: req.query }));
  } catch (error) {
    return next(error);
  }
};

exports.createRole = async (req, res, next) => {
  try {
    await rbacService.createRole({
      ...req.body,
      permissions: Array.isArray(req.body.permissions)
        ? req.body.permissions
        : req.body.permissions
          ? [req.body.permissions]
          : []
    });
    await logAction({ actor: req.user._id, action: 'roles.create.web', targetType: 'Role', req });
    return res.redirect('/admin/roles?message=Role created');
  } catch (error) {
    return next(error);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    await rbacService.updateRole(req.params.id, {
      ...req.body,
      permissions: Array.isArray(req.body.permissions)
        ? req.body.permissions
        : req.body.permissions
          ? [req.body.permissions]
          : []
    });
    await logAction({ actor: req.user._id, action: 'roles.update.web', targetType: 'Role', targetId: req.params.id, req });
    return res.redirect('/admin/roles?message=Role updated');
  } catch (error) {
    return next(error);
  }
};

exports.deleteRole = async (req, res, next) => {
  try {
    await rbacService.deleteRole(req.params.id);
    await logAction({ actor: req.user._id, action: 'roles.delete.web', targetType: 'Role', targetId: req.params.id, req });
    return res.redirect('/admin/roles?message=Role deleted');
  } catch (error) {
    return next(error);
  }
};

exports.renderPermissions = async (req, res, next) => {
  try {
    const data = await rbacService.listPermissions(req.query);
    return res.render('permissions/index', viewData(req, { title: 'Permissions', data, filters: req.query }));
  } catch (error) {
    return next(error);
  }
};

exports.createPermission = async (req, res, next) => {
  try {
    await rbacService.createPermission(req.body);
    await logAction({ actor: req.user._id, action: 'permissions.create.web', targetType: 'Permission', req });
    return res.redirect('/admin/permissions?message=Permission created');
  } catch (error) {
    return next(error);
  }
};

exports.updatePermission = async (req, res, next) => {
  try {
    await rbacService.updatePermission(req.params.id, req.body);
    await logAction({
      actor: req.user._id,
      action: 'permissions.update.web',
      targetType: 'Permission',
      targetId: req.params.id,
      req
    });
    return res.redirect('/admin/permissions?message=Permission updated');
  } catch (error) {
    return next(error);
  }
};

exports.deletePermission = async (req, res, next) => {
  try {
    await rbacService.deletePermission(req.params.id);
    await logAction({
      actor: req.user._id,
      action: 'permissions.delete.web',
      targetType: 'Permission',
      targetId: req.params.id,
      req
    });
    return res.redirect('/admin/permissions?message=Permission deleted');
  } catch (error) {
    return next(error);
  }
};

exports.renderProfile = async (req, res, next) => {
  try {
    const profile = await profileService.getProfile(req.user._id);
    return res.render('profile/index', viewData(req, { title: 'Profile', profile }));
  } catch (error) {
    return next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (req.file) payload.avatar = `/${process.env.UPLOAD_DIR || 'uploads'}/${req.file.filename}`;

    await profileService.updateProfile(req.user._id, payload);
    await logAction({ actor: req.user._id, action: 'profile.update.web', targetType: 'User', targetId: req.user._id.toString(), req });
    return res.redirect('/admin/profile?message=Profile updated');
  } catch (error) {
    return next(error);
  }
};

exports.changePassword = async (req, res, next) => {
  try {
    await profileService.changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
    await logAction({
      actor: req.user._id,
      action: 'profile.change_password.web',
      targetType: 'User',
      targetId: req.user._id.toString(),
      req
    });
    return res.redirect('/admin/profile?message=Password changed');
  } catch (error) {
    return next(error);
  }
};

exports.renderLogs = async (req, res, next) => {
  try {
    const data = await listLogs({ page: Number(req.query.page || 1), limit: Number(req.query.limit || 15) });
    return res.render('logs/index', viewData(req, { title: 'Activity Logs', data }));
  } catch (error) {
    return next(error);
  }
};
