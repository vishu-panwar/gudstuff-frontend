/**
 * Database Setup Script
 * Run this after the security updates to ensure optimal performance
 * 
 * Usage: node scripts/setup-database.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';

dotenv.config();

async function setupDatabase() {
  try {
    console.log('🔧 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Create indexes for performance
    console.log('📊 Creating indexes...');
    
    // 1. Email index (already exists from unique constraint, but ensure it)
    await User.collection.createIndex({ email: 1 }, { unique: true });
    console.log('✅ Email index created');

    // 2. Session ID index for fast session lookups
    await User.collection.createIndex(
      { 'activeSessions.sessionId': 1 },
      { sparse: true, name: 'idx_active_sessions_sessionId' }
    );
    console.log('✅ Active sessions sessionId index created');

    // 3. Password reset token index
    await User.collection.createIndex(
      { passwordResetToken: 1, passwordResetExpires: 1 },
      { sparse: true, name: 'idx_password_reset' }
    );
    console.log('✅ Password reset token index created');

    // 4. Email verification token index
    await User.collection.createIndex(
      { emailVerificationToken: 1, emailVerificationExpires: 1 },
      { sparse: true, name: 'idx_email_verification' }
    );
    console.log('✅ Email verification token index created');

    // 5. Active status + email verified compound index (for login queries)
    await User.collection.createIndex(
      { isActive: 1, isEmailVerified: 1 },
      { name: 'idx_account_status' }
    );
    console.log('✅ Account status index created');

    // List all indexes
    console.log('\n📋 All indexes on users collection:');
    const indexes = await User.collection.getIndexes();
    Object.keys(indexes).forEach(indexName => {
      console.log(`   - ${indexName}:`, JSON.stringify(indexes[indexName], null, 2));
    });

    // Get collection stats
    console.log('\n📊 Collection Statistics:');
    const stats = await User.collection.stats();
    console.log(`   Total documents: ${stats.count}`);
    console.log(`   Storage size: ${(stats.storageSize / 1024).toFixed(2)} KB`);
    console.log(`   Average document size: ${(stats.avgObjSize / 1024).toFixed(2)} KB`);
    console.log(`   Total indexes: ${stats.nindexes}`);
    console.log(`   Total index size: ${(stats.totalIndexSize / 1024).toFixed(2)} KB`);

    // Check for users without activeSessions field (from before migration)
    console.log('\n🔍 Checking data consistency...');
    const usersWithoutSessions = await User.countDocuments({
      activeSessions: { $exists: false }
    });
    
    if (usersWithoutSessions > 0) {
      console.log(`⚠️  Found ${usersWithoutSessions} users without activeSessions field`);
      console.log('   Adding default value...');
      
      await User.updateMany(
        { activeSessions: { $exists: false } },
        { $set: { activeSessions: [] } }
      );
      
      console.log('✅ All users now have activeSessions field');
    } else {
      console.log('✅ All users have activeSessions field');
    }

    // Check password complexity for existing users (warning only)
    console.log('\n🔐 Checking password policy compliance...');
    const totalUsers = await User.countDocuments({});
    console.log(`   Total users in database: ${totalUsers}`);
    console.log('   Note: Existing passwords are NOT validated retroactively');
    console.log('   Users will be required to use strong passwords on:');
    console.log('   - Password change');
    console.log('   - Password reset');
    console.log('   - New registration');

    console.log('\n✅ Database setup complete!');
    console.log('\n📝 Next steps:');
    console.log('   1. Review indexes in MongoDB Compass');
    console.log('   2. Monitor query performance');
    console.log('   3. Consider sending password policy update email to users');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database setup failed:', error);
    process.exit(1);
  }
}

setupDatabase();
