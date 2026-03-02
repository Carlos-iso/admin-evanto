const router = require('express').Router();
const profileController = require('../controllers/profile.controller');
const { authenticate } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const validateRequest = require('../middlewares/validateRequest');
const { updateProfileValidation, changePasswordValidation } = require('../validations/profile.validation');

/**
 * @swagger
 * /profile:
 *   get:
 *     summary: Get logged user profile
 */
router.get('/', authenticate, profileController.getProfile);

/**
 * @swagger
 * /profile:
 *   put:
 *     summary: Update profile
 */
router.put('/', authenticate, upload.single('avatar'), updateProfileValidation, validateRequest, profileController.updateProfile);

/**
 * @swagger
 * /profile/change-password:
 *   put:
 *     summary: Change profile password
 */
router.put('/change-password', authenticate, changePasswordValidation, validateRequest, profileController.changePassword);

module.exports = router;
