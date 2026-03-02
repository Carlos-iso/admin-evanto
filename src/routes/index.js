const router = require('express').Router();

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./users.routes'));
router.use('/roles', require('./roles.routes'));
router.use('/permissions', require('./permissions.routes'));
router.use('/profile', require('./profile.routes'));
router.use('/dashboard', require('./dashboard.routes'));

module.exports = router;
