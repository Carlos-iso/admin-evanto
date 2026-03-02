const router = require('express').Router();
const permissionController = require('../controllers/permission.controller');
const { authenticate, requirePermission } = require('../middlewares/auth');
const validateRequest = require('../middlewares/validateRequest');
const {
  paginationValidation,
  createPermissionValidation,
  updatePermissionValidation
} = require('../validations/rbac.validation');

/**
 * @swagger
 * /permissions:
 *   get:
 *     summary: List permissions
 */
router.get(
  '/',
  authenticate,
  requirePermission('permissions.view'),
  paginationValidation,
  validateRequest,
  permissionController.listPermissions
);

/**
 * @swagger
 * /permissions:
 *   post:
 *     summary: Create permission
 */
router.post(
  '/',
  authenticate,
  requirePermission('permissions.create'),
  createPermissionValidation,
  validateRequest,
  permissionController.createPermission
);

/**
 * @swagger
 * /permissions/{id}:
 *   put:
 *     summary: Update permission
 */
router.put(
  '/:id',
  authenticate,
  requirePermission('permissions.update'),
  updatePermissionValidation,
  validateRequest,
  permissionController.updatePermission
);

/**
 * @swagger
 * /permissions/{id}:
 *   delete:
 *     summary: Delete permission
 */
router.delete('/:id', authenticate, requirePermission('permissions.delete'), permissionController.deletePermission);

module.exports = router;
