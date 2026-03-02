const router = require('express').Router();
const userController = require('../controllers/user.controller');
const { authenticate, requirePermission } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const validateRequest = require('../middlewares/validateRequest');
const { userListValidation, createUserValidation, updateUserValidation } = require('../validations/user.validation');

/**
 * @swagger
 * /users:
 *   get:
 *     summary: List users
 */
router.get('/', authenticate, requirePermission('users.view'), userListValidation, validateRequest, userController.listUsers);

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Get a user by ID
 */
router.get('/:id', authenticate, requirePermission('users.view'), userController.getUser);

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create user
 */
router.post(
  '/',
  authenticate,
  requirePermission('users.create'),
  upload.single('avatar'),
  createUserValidation,
  validateRequest,
  userController.createUser
);

/**
 * @swagger
 * /users/{id}:
 *   put:
 *     summary: Update user
 */
router.put(
  '/:id',
  authenticate,
  requirePermission('users.update'),
  upload.single('avatar'),
  updateUserValidation,
  validateRequest,
  userController.updateUser
);

/**
 * @swagger
 * /users/{id}:
 *   delete:
 *     summary: Delete user
 */
router.delete('/:id', authenticate, requirePermission('users.delete'), userController.deleteUser);

module.exports = router;
