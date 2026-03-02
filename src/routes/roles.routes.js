const router = require('express').Router();
const roleController = require('../controllers/role.controller');
const { authenticate, requirePermission } = require('../middlewares/auth');
const validateRequest = require('../middlewares/validateRequest');
const { paginationValidation, createRoleValidation, updateRoleValidation } = require('../validations/rbac.validation');

/**
 * @swagger
 * /roles:
 *   get:
 *     summary: List roles
 */
router.get('/', authenticate, requirePermission('roles.view'), paginationValidation, validateRequest, roleController.listRoles);

/**
 * @swagger
 * /roles:
 *   post:
 *     summary: Create role
 */
router.post('/', authenticate, requirePermission('roles.create'), createRoleValidation, validateRequest, roleController.createRole);

/**
 * @swagger
 * /roles/{id}:
 *   put:
 *     summary: Update role
 */
router.put('/:id', authenticate, requirePermission('roles.update'), updateRoleValidation, validateRequest, roleController.updateRole);

/**
 * @swagger
 * /roles/{id}:
 *   delete:
 *     summary: Delete role
 */
router.delete('/:id', authenticate, requirePermission('roles.delete'), roleController.deleteRole);

module.exports = router;
