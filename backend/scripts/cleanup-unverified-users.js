import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import User model
import User from '../src/models/User.js';

const cleanupUnverifiedUsers = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Delete users who are:
    // 1. Not active (isActive: false)
    // 2. Email not verified (isEmailVerified: false)
    // 3. Created more than 24 hours ago
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const result = await User.deleteMany({
      isActive: false,
      isEmailVerified: false,
      createdAt: { $lt: oneDayAgo }
    });

    console.log(`🗑️  Deleted ${result.deletedCount} unverified users older than 24 hours`);

    // Also find and report users who are inactive but recent
    const recentUnverified = await User.countDocuments({
      isActive: false,
      isEmailVerified: false,
      createdAt: { $gte: oneDayAgo }
    });

    console.log(`⏳ ${recentUnverified} unverified users created in last 24 hours (not deleted)`);

    console.log('✅ Cleanup complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  }
};

cleanupUnverifiedUsers();
