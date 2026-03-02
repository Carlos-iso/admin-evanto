const crypto = require('crypto');

exports.generateRandomToken = () => crypto.randomBytes(32).toString('hex');
