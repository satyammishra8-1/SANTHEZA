import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import {getDefaultCollege} from '../config/bootstrap.js';
import {env} from '../config/env.js';
import {User} from '../models/User.js';

async function migrateSuperAdmin() {
  const {name, email, password} = env.superAdmin;

  if (!name || !email || !password) {
    console.error(
      '[migrate:super-admin] ERROR: SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, and SUPER_ADMIN_PASSWORD must all be set in backend/.env.'
    );
    process.exitCode = 1;
    return;
  }

  if (password.length < 8) {
    console.error(
      '[migrate:super-admin] ERROR: SUPER_ADMIN_PASSWORD must be at least 8 characters long.'
    );
    process.exitCode = 1;
    return;
  }

  console.log('[migrate:super-admin] Connecting to MongoDB...');
  await mongoose.connect(env.mongodbUri, {serverSelectionTimeoutMS: 10000});

  const college = await getDefaultCollege();
  const existing = await User.findOne({email});

  if (existing) {
    let updated = false;
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      updated = true;
    }
    if (existing.accountStatus !== 'active') {
      existing.accountStatus = 'active';
      updated = true;
    }
    if (existing.name !== name) {
      existing.name = name;
      updated = true;
    }
    if (updated) {
      await existing.save();
      console.log(
        '[migrate:super-admin] Existing super-admin account verified and updated (password preserved).'
      );
    } else {
      console.log(
        '[migrate:super-admin] Super-admin account already exists and is up to date.'
      );
    }
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    collegeId: college._id,
    role: 'admin',
    accountStatus: 'active',
    name,
    email,
    passwordHash,
    department: 'Campus Administration',
  });

  console.log(
    '[migrate:super-admin] Super-admin account created successfully.'
  );
}

migrateSuperAdmin()
  .catch((err) => {
    console.error('[migrate:super-admin] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
