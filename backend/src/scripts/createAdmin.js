import dotenv from 'dotenv';
import path from 'path';
import mongoose from 'mongoose';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { ROLES, AUDIT_ACTIONS } from '../config/constants.js';
import { recordAuditLog } from '../utils/audit.util.js';

const createAdmin = async () => {
  try {
    await connectDB();

    const email = process.argv[2] || process.env.ADMIN_EMAIL || 'admin@campusway.edu';
    const password = process.argv[3] || process.env.ADMIN_PASSWORD || 'AdminPassword123!';

    if (!email || !password) {
      console.error('Usage: node src/scripts/createAdmin.js <email> <password>');
      process.exit(1);
    }

    const existingAdmin = await User.findOne({ email: email.toLowerCase() });
    if (existingAdmin) {
      console.log(`[Admin Bootstrap] Account for ${email} already exists.`);
      await mongoose.connection.close();
      process.exit(0);
    }

    const admin = await User.create({
      email: email.toLowerCase(),
      password,
      role: ROLES.ADMIN,
      isActive: true,
      lastLogin: new Date()
    });

    console.log(`✅ Administrator account created successfully:`);
    console.log(`   Email: ${admin.email}`);
    console.log(`   Role:  ${admin.role}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`[Admin Bootstrap Error]: ${error.message}`);
    process.exit(1);
  }
};

createAdmin();
