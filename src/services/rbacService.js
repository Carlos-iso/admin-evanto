const ApiError = require('../utils/ApiError');
const Role = require('../models/Role');
const Permission = require('../models/Permission');

exports.listPermissions = async ({ page = 1, limit = 10, search = '' }) => {
  const query = search
    ? { $or: [{ name: { $regex: search, $options: 'i' } }, { slug: { $regex: search, $options: 'i' } }] }
    : {};

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Permission.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Permission.countDocuments(query)
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 }
  };
};

exports.createPermission = async (payload) => {
  const exists = await Permission.findOne({ slug: payload.slug.toLowerCase() });
  if (exists) throw new ApiError(409, 'Permission slug already exists');
  return Permission.create(payload);
};

exports.updatePermission = async (id, payload) => {
  if (payload.slug) {
    const exists = await Permission.findOne({ slug: payload.slug.toLowerCase(), _id: { $ne: id } });
    if (exists) throw new ApiError(409, 'Permission slug already exists');
  }

  const permission = await Permission.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
  if (!permission) throw new ApiError(404, 'Permission not found');
  return permission;
};

exports.deletePermission = async (id) => {
  const permission = await Permission.findByIdAndDelete(id);
  if (!permission) throw new ApiError(404, 'Permission not found');

  await Role.updateMany({ permissions: id }, { $pull: { permissions: id } });
  return true;
};

exports.listRoles = async ({ page = 1, limit = 10, search = '' }) => {
  const query = search
    ? { $or: [{ name: { $regex: search, $options: 'i' } }, { slug: { $regex: search, $options: 'i' } }] }
    : {};

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Role.find(query).populate('permissions', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Role.countDocuments(query)
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 }
  };
};

exports.createRole = async ({ name, slug, description, permissions = [] }) => {
  const exists = await Role.findOne({ slug: slug.toLowerCase() });
  if (exists) throw new ApiError(409, 'Role slug already exists');

  return Role.create({ name, slug, description, permissions });
};

exports.updateRole = async (id, { name, slug, description, permissions = [] }) => {
  if (slug) {
    const exists = await Role.findOne({ slug: slug.toLowerCase(), _id: { $ne: id } });
    if (exists) throw new ApiError(409, 'Role slug already exists');
  }

  const role = await Role.findByIdAndUpdate(
    id,
    { name, slug, description, permissions },
    { new: true, runValidators: true }
  ).populate('permissions', 'name slug');

  if (!role) throw new ApiError(404, 'Role not found');
  return role;
};

exports.deleteRole = async (id) => {
  const role = await Role.findByIdAndDelete(id);
  if (!role) throw new ApiError(404, 'Role not found');
  return true;
};
