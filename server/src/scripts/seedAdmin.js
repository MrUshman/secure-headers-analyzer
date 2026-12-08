const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');

const BCRYPT_ROUNDS = 12;

async function ensureAdminFromEnv({ email, password, name = 'HeaderGuard Admin' } = {}) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');
  const cleanName = String(name || 'HeaderGuard Admin').trim();

  if (!normalizedEmail) {
    throw new Error('ADMIN_EMAIL environment variable is required');
  }
  if (rawPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long');
  }

  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      existing.name = cleanName || existing.name;
      await existing.save();
      console.log(`[seed:admin] Promoted existing user ${normalizedEmail} to admin role.`);
    }
    return existing;
  }

  const passwordHash = await bcrypt.hash(rawPassword, BCRYPT_ROUNDS);
  const created = await User.create({
    name: cleanName,
    email: normalizedEmail,
    passwordHash,
    role: 'admin'
  });
  console.log(`[seed:admin] Created admin account ${normalizedEmail}.`);
  return created;
}

async function runCli() {
  await connectDB();
  await ensureAdminFromEnv({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    name: process.env.ADMIN_NAME
  });
  await mongoose.disconnect();
}

if (require.main === module) {
  runCli().catch(async (err) => {
    console.error('[seed:admin] Failed:', err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}

module.exports = { ensureAdminFromEnv };
