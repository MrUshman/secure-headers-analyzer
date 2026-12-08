const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');

const BCRYPT_ROUNDS = 12;

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'HeaderGuard Admin').trim();

  if (!email) {
    throw new Error('ADMIN_EMAIL environment variable is required');
  }
  if (password.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long');
  }

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.name = name || existing.name;
    existing.passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await existing.save();
    console.log(`[seed:admin] Updated existing user ${email} to admin role.`);
  } else {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await User.create({ name, email, passwordHash, role: 'admin' });
    console.log(`[seed:admin] Created admin account ${email}.`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('[seed:admin] Failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
