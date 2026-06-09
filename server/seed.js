/**
 * Seed script — creates an initial admin account (and optionally demo data).
 * Run with: npm run seed
 *
 * Uses SEED_ADMIN_* values from your .env file. Safe to run multiple times:
 * it will not duplicate the admin if it already exists.
 */
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';

const run = async () => {
  await connectDB();

  const name = process.env.SEED_ADMIN_NAME || 'Admin';
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    await User.create({ name, email, password, role: 'admin' });
    console.log('Admin account created:');
    console.log(`  email:    ${email}`);
    console.log(`  password: ${password}`);
    console.log('Log in and change this password / create employees from the admin view.');
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
