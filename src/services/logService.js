const ActivityLog = require('../models/ActivityLog');

exports.logAction = async ({ actor, action, targetType = '', targetId = '', metadata = {}, req = null }) => {
  await ActivityLog.create({
    actor: actor || null,
    action,
    targetType,
    targetId,
    metadata,
    ip: req?.ip || '',
    userAgent: req?.headers?.['user-agent'] || ''
  });
};

exports.listLogs = async ({ page = 1, limit = 15 }) => {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    ActivityLog.find().populate('actor', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    ActivityLog.countDocuments()
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
};
