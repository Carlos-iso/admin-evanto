require('dotenv').config();

const connectDB = require('../src/config/db');
const Permission = require('../src/models/Permission');
const Role = require('../src/models/Role');
const User = require('../src/models/User');

const permissionsSeed = [
  ['dashboard.view', 'View dashboard'],
  ['users.view', 'View users'],
  ['users.create', 'Create users'],
  ['users.update', 'Update users'],
  ['users.delete', 'Delete users'],
  ['roles.view', 'View roles'],
  ['roles.create', 'Create roles'],
  ['roles.update', 'Update roles'],
  ['roles.delete', 'Delete roles'],
  ['permissions.view', 'View permissions'],
  ['permissions.create', 'Create permissions'],
  ['permissions.update', 'Update permissions'],
  ['permissions.delete', 'Delete permissions'],
  ['logs.view', 'View logs']
];

async function runSeed() {
  await connectDB();

  const permissionDocs = [];

  for (const [slug, name] of permissionsSeed) {
    const doc = await Permission.findOneAndUpdate(
      { slug },
      {
        name,
        slug,
        description: `${name} permission`
      },
      { new: true, upsert: true }
    );
    permissionDocs.push(doc);
  }

  const adminRole = await Role.findOneAndUpdate(
    { slug: 'admin' },
    {
      name: 'Admin',
      slug: 'admin',
      description: 'System administrator with full access',
      permissions: permissionDocs.map((item) => item._id)
    },
    { new: true, upsert: true }
  );

  await Role.findOneAndUpdate(
    { slug: 'viewer' },
    {
      name: 'Viewer',
      slug: 'viewer',
      description: 'Basic read-only role',
      permissions: permissionDocs
        .filter((p) => ['dashboard.view', 'users.view', 'roles.view', 'permissions.view'].includes(p.slug))
        .map((p) => p._id)
    },
    { new: true, upsert: true }
  );

  const email = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
  const password = process.env.SEED_ADMIN_PASSWORD || '123456';

  const existingAdmin = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!existingAdmin) {
    await User.create({
      name: 'System Admin',
      email,
      password,
      role: adminRole._id,
      isActive: true
    });
  } else {
    existingAdmin.role = adminRole._id;
    existingAdmin.password = password;
    existingAdmin.isActive = true;
    await existingAdmin.save();
  }

  console.log('Seed finished');
  console.log(`Admin user: ${email}`);
  process.exit(0);
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
