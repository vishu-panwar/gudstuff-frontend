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

const fixExistingUsers = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Update strategy:
    // 1. Users who are email verified should be active
    // 2. Users who are not email verified should be inactive

    // Activate all verified users
    const activatedResult = await User.updateMany(
      { isEmailVerified: true, isActive: false },
      { $set: { isActive: true } }
    );
    console.log(`✅ Activated ${activatedResult.modifiedCount} verified users`);

    // Deactivate all unverified users
    const deactivatedResult = await User.updateMany(
      { isEmailVerified: false, isActive: true },
      { $set: { isActive: false } }
    );
    console.log(`⚠️  Deactivated ${deactivatedResult.modifiedCount} unverified users`);

    // Report current status
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const verifiedUsers = await User.countDocuments({ isEmailVerified: true });
    const pendingUsers = await User.countDocuments({ 
      isActive: false, 
      isEmailVerified: false 
    });

    console.log('\n📊 Database Status:');
    console.log(`   Total users: ${totalUsers}`);
    console.log(`   Active users: ${activeUsers}`);
    console.log(`   Verified users: ${verifiedUsers}`);
    console.log(`   Pending verification: ${pendingUsers}`);

    console.log('\n✅ Fix complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during fix:', error);
    process.exit(1);
  }
};

fixExistingUsers();
