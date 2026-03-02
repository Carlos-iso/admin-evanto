const ApiError = require('../utils/ApiError');
const User = require('../models/User');

exports.listUsers = async ({ page = 1, limit = 10, search = '', isActive, role, sort = '-createdAt' }) => {
  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  if (typeof isActive !== 'undefined' && isActive !== '') {
    query.isActive = isActive === 'true' || isActive === true;
  }

  if (role) query.role = role;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    User.find(query).populate('role', 'name slug').sort(sort).skip(skip).limit(limit),
    User.countDocuments(query)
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

exports.getUserById = async (id) => {
  const user = await User.findById(id).populate('role', 'name slug');
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

exports.createUser = async (payload) => {
  const exists = await User.findOne({ email: payload.email.toLowerCase() });
  if (exists) throw new ApiError(409, 'Email already in use');

  const user = await User.create(payload);
  return User.findById(user._id).populate('role', 'name slug');
};

exports.updateUser = async (id, payload) => {
  if (payload.email) {
    const exists = await User.findOne({ email: payload.email.toLowerCase(), _id: { $ne: id } });
    if (exists) throw new ApiError(409, 'Email already in use');
  }

  const user = await User.findByIdAndUpdate(id, payload, { new: true, runValidators: true }).populate(
    'role',
    'name slug'
  );

  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

exports.deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  if (!user) throw new ApiError(404, 'User not found');
  return true;
};
