const { body, query } = require('express-validator');

exports.paginationValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
];

exports.createPermissionValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('slug').trim().notEmpty().withMessage('Slug is required')
];

exports.updatePermissionValidation = [
  body('name').optional().trim().notEmpty(),
  body('slug').optional().trim().notEmpty()
];

exports.createRoleValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('slug').trim().notEmpty().withMessage('Slug is required'),
  body('permissions').optional().isArray().withMessage('Permissions must be an array')
];

exports.updateRoleValidation = [
  body('name').optional().trim().notEmpty(),
  body('slug').optional().trim().notEmpty(),
  body('permissions').optional().isArray().withMessage('Permissions must be an array')
];
