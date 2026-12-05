/**
 * Database Inspection Script
 * View current database state and security setup
 * 
 * Usage: node scripts/inspect-database.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';

dotenv.config();

async function inspectDatabase() {
  try {
    console.log('🔍 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('=' .repeat(60));
    console.log('DATABASE INSPECTION REPORT');
    console.log('=' .repeat(60));

    // 1. Collection Overview
    console.log('\n📊 COLLECTION OVERVIEW');
    console.log('-' .repeat(60));
    const totalUsers = await User.countDocuments({});
    const verifiedUsers = await User.countDocuments({ isEmailVerified: true });
    const activeUsers = await User.countDocuments({ isActive: true });
    const adminUsers = await User.countDocuments({ role: 'admin' });
    
    console.log(`Total Users:          ${totalUsers}`);
    console.log(`Email Verified:       ${verifiedUsers} (${((verifiedUsers/totalUsers)*100).toFixed(1)}%)`);
    console.log(`Active Accounts:      ${activeUsers} (${((activeUsers/totalUsers)*100).toFixed(1)}%)`);
    console.log(`Admin Accounts:       ${adminUsers}`);

    // 2. Session Information
    console.log('\n🔐 SESSION INFORMATION');
    console.log('-' .repeat(60));
    const usersWithSessions = await User.aggregate([
      { $match: { 'activeSessions.0': { $exists: true } } },
      { $project: { sessionCount: { $size: '$activeSessions' } } }
    ]);
    
    const totalActiveSessions = usersWithSessions.reduce((sum, u) => sum + u.sessionCount, 0);
    console.log(`Users with active sessions: ${usersWithSessions.length}`);
    console.log(`Total active sessions:      ${totalActiveSessions}`);
    if (usersWithSessions.length > 0) {
      console.log(`Average sessions per user:  ${(totalActiveSessions / usersWithSessions.length).toFixed(2)}`);
    }

    // 3. Security Field Status
    console.log('\n🛡️  SECURITY FIELD STATUS');
    console.log('-' .repeat(60));
    
    const securityStats = await User.aggregate([
      {
        $project: {
          hasPasswordChangedAt: { $cond: [{ $ifNull: ['$passwordChangedAt', false] }, 1, 0] },
          hasActiveSessions: { $cond: [{ $ifNull: ['$activeSessions', false] }, 1, 0] },
          sessionCount: { $size: { $ifNull: ['$activeSessions', []] } }
        }
      },
      {
        $group: {
          _id: null,
          usersWithPasswordChangedAt: { $sum: '$hasPasswordChangedAt' },
          usersWithActiveSessions: { $sum: '$hasActiveSessions' },
          totalSessions: { $sum: '$sessionCount' }
        }
      }
    ]);

    if (securityStats.length > 0) {
      const stats = securityStats[0];
      console.log(`Users with passwordChangedAt: ${stats.usersWithPasswordChangedAt}`);
      console.log(`Users with activeSessions:    ${stats.usersWithActiveSessions}`);
    }

    // 4. Index Information
    console.log('\n📇 INDEX INFORMATION');
    console.log('-' .repeat(60));
    const indexes = await User.collection.getIndexes();
    console.log('Existing indexes:');
    Object.keys(indexes).forEach(indexName => {
      const indexDef = indexes[indexName];
      console.log(`\n  ${indexName}:`);
      console.log(`    Keys: ${JSON.stringify(indexDef.key)}`);
      if (indexDef.unique) console.log(`    Unique: true`);
      if (indexDef.sparse) console.log(`    Sparse: true`);
    });

    // 5. Recent Activity
    console.log('\n⏰ RECENT ACTIVITY');
    console.log('-' .repeat(60));
    const recentUsers = await User.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email createdAt isEmailVerified isActive');
    
    console.log('Last 5 registered users:');
    recentUsers.forEach((user, idx) => {
      console.log(`  ${idx + 1}. ${user.email}`);
      console.log(`     Registered: ${user.createdAt.toISOString()}`);
      console.log(`     Verified: ${user.isEmailVerified ? '✓' : '✗'}`);
      console.log(`     Active: ${user.isActive ? '✓' : '✗'}`);
    });

    // 6. Sample User Structure
    console.log('\n📄 SAMPLE USER STRUCTURE');
    console.log('-' .repeat(60));
    const sampleUser = await User.findOne({}).select('+activeSessions +passwordChangedAt');
    if (sampleUser) {
      const userStructure = {
        _id: '<ObjectId>',
        name: '<string>',
        email: '<string>',
        role: sampleUser.role || 'customer',
        isEmailVerified: '<boolean>',
        isActive: '<boolean>',
        createdAt: '<Date>',
        updatedAt: '<Date>',
        passwordChangedAt: sampleUser.passwordChangedAt ? '<Date>' : '<not set>',
        activeSessions: `<array[${sampleUser.activeSessions?.length || 0}]>`
      };
      console.log(JSON.stringify(userStructure, null, 2));
    } else {
      console.log('No users found in database');
    }

    // 7. Data Integrity Checks
    console.log('\n✅ DATA INTEGRITY CHECKS');
    console.log('-' .repeat(60));
    
    // Check for users without required fields
    const usersWithoutEmail = await User.countDocuments({ email: { $exists: false } });
    const usersWithoutName = await User.countDocuments({ name: { $exists: false } });
    const usersWithoutRole = await User.countDocuments({ role: { $exists: false } });
    
    console.log(`Users without email:          ${usersWithoutEmail} ${usersWithoutEmail === 0 ? '✓' : '✗ ISSUE'}`);
    console.log(`Users without name:           ${usersWithoutName} ${usersWithoutName === 0 ? '✓' : '✗ ISSUE'}`);
    console.log(`Users without role:           ${usersWithoutRole} ${usersWithoutRole === 0 ? '✓' : '✗ ISSUE'}`);

    // 8. Recommendations
    console.log('\n💡 RECOMMENDATIONS');
    console.log('-' .repeat(60));
    
    const recommendations = [];
    
    if (totalUsers > 100 && Object.keys(indexes).length < 5) {
      recommendations.push('Consider running setup-database.js to create performance indexes');
    }
    
    if (verifiedUsers < totalUsers * 0.5) {
      recommendations.push('Low verification rate - consider implementing email reminders');
    }
    
    if (usersWithSessions.length === 0 && totalUsers > 0) {
      recommendations.push('No active sessions found - users may need to login again');
    }
    
    if (recommendations.length === 0) {
      console.log('✓ Database looks good! No immediate actions needed.');
    } else {
      recommendations.forEach((rec, idx) => {
        console.log(`${idx + 1}. ${rec}`);
      });
    }

    console.log('\n' + '=' .repeat(60));
    console.log('INSPECTION COMPLETE');
    console.log('=' .repeat(60) + '\n');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Database inspection failed:', error);
    process.exit(1);
  }
}

inspectDatabase();
