const User = require('../models/User');
const Role = require('../models/Role');

exports.getDashboardData = async () => {
  const [usersCount, rolesCount, latestUsers] = await Promise.all([
    User.countDocuments(),
    Role.countDocuments(),
    User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt isActive')
  ]);

  return {
    usersCount,
    rolesCount,
    latestUsers,
    metrics: {
      mrr: 14520,
      activeSubscriptions: 213,
      churnRate: 3.2,
      trialUsers: 48
    }
  };
};
