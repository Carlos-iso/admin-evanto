const router = require('express').Router();
const webController = require('../controllers/web.controller');
const upload = require('../middlewares/upload');
const { requireWebAuth, requirePermission } = require('../middlewares/auth');

router.get('/', (req, res) => res.redirect('/admin/login'));

router.get('/admin/login', webController.renderLogin);
router.post('/admin/login', webController.handleLogin);

router.use('/admin', requireWebAuth);

router.post('/admin/logout', webController.handleLogout);
router.get('/admin/dashboard', requirePermission('dashboard.view'), webController.renderDashboard);

router.get('/admin/users', requirePermission('users.view'), webController.renderUsers);
router.post('/admin/users', requirePermission('users.create'), upload.single('avatar'), webController.createUser);
router.post('/admin/users/:id/update', requirePermission('users.update'), upload.single('avatar'), webController.updateUser);
router.post('/admin/users/:id/delete', requirePermission('users.delete'), webController.deleteUser);

router.get('/admin/roles', requirePermission('roles.view'), webController.renderRoles);
router.post('/admin/roles', requirePermission('roles.create'), webController.createRole);
router.post('/admin/roles/:id/update', requirePermission('roles.update'), webController.updateRole);
router.post('/admin/roles/:id/delete', requirePermission('roles.delete'), webController.deleteRole);

router.get('/admin/permissions', requirePermission('permissions.view'), webController.renderPermissions);
router.post('/admin/permissions', requirePermission('permissions.create'), webController.createPermission);
router.post('/admin/permissions/:id/update', requirePermission('permissions.update'), webController.updatePermission);
router.post('/admin/permissions/:id/delete', requirePermission('permissions.delete'), webController.deletePermission);

router.get('/admin/profile', webController.renderProfile);
router.post('/admin/profile/update', upload.single('avatar'), webController.updateProfile);
router.post('/admin/profile/password', webController.changePassword);

router.get('/admin/logs', requirePermission('logs.view'), webController.renderLogs);

module.exports = router;
