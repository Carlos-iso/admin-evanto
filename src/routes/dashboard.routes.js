const router = require('express').Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate, requirePermission } = require('../middlewares/auth');

/**
 * @swagger
 * /dashboard:
 *   get:
 *     summary: Get dashboard metrics
 */
router.get('/', authenticate, requirePermission('dashboard.view'), dashboardController.getDashboard);

module.exports = router;
