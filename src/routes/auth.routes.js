const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middlewares/auth');
const validateRequest = require('../middlewares/validateRequest');
const {
  registerValidation,
  loginValidation,
  passwordResetRequestValidation,
  passwordResetValidation
} = require('../validations/auth.validation');

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Register a new user
 */
router.post('/register', registerValidation, validateRequest, authController.register);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Login and get JWT tokens
 */
router.post('/login', loginValidation, validateRequest, authController.login);

/**
 * @swagger
 * /auth/refresh:
 *   post:
 *     summary: Refresh JWT access token
 */
router.post('/refresh', authController.refresh);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: Logout and revoke refresh token
 */
router.post('/logout', authenticate, authController.logout);

/**
 * @swagger
 * /auth/request-reset:
 *   post:
 *     summary: Request password reset token
 */
router.post('/request-reset', passwordResetRequestValidation, validateRequest, authController.requestPasswordReset);

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Reset password with token
 */
router.post('/reset-password', passwordResetValidation, validateRequest, authController.resetPassword);

module.exports = router;
