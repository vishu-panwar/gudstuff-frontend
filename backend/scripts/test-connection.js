/**
 * Test MongoDB Connection
 * Quick script to verify your MongoDB connection works
 * 
 * Usage: node scripts/test-connection.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

async function testConnection() {
  console.log('🔍 Testing MongoDB Connection...\n');

  // Check if MONGODB_URI exists
  if (!process.env.MONGODB_URI) {
    console.error('❌ MONGODB_URI is not set in .env file');
    console.log('\n📝 To fix:');
    console.log('1. Create .env file from .env.example');
    console.log('2. Add your MongoDB connection string');
    console.log('   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gudstuff');
    process.exit(1);
  }

  console.log('✓ MONGODB_URI found in environment');
  console.log(`  Connection string: ${process.env.MONGODB_URI.substring(0, 30)}...`);
  console.log('');

  // Test connection
  console.log('⏳ Attempting to connect...');
  console.log('   This may take 10-30 seconds...\n');

  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000, // 10 second timeout
    });

    console.log('✅ SUCCESS! Connected to MongoDB');
    console.log(`   Host: ${mongoose.connection.host}`);
    console.log(`   Database: ${mongoose.connection.name}`);
    console.log(`   Port: ${mongoose.connection.port}`);
    
    // List collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log(`\n📚 Collections in database (${collections.length}):`);
    collections.forEach(col => {
      console.log(`   - ${col.name}`);
    });

    // Test a simple query
    console.log('\n🧪 Testing database operations...');
    const User = mongoose.connection.db.collection('users');
    const userCount = await User.countDocuments();
    console.log(`   Users in database: ${userCount}`);

    console.log('\n✅ All tests passed!');
    console.log('\n🎉 Your MongoDB connection is working perfectly!');
    console.log('\n📝 Next steps:');
    console.log('   1. Run: node scripts/setup-database.js');
    console.log('   2. Run: node scripts/inspect-database.js');
    console.log('   3. Start your backend: node src/server.js');

    await mongoose.disconnect();
    process.exit(0);

  } catch (error) {
    console.error('\n❌ CONNECTION FAILED');
    console.error('\nError:', error.message);
    
    console.log('\n🔧 Troubleshooting:');
    
    if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.log('\n📍 IP Whitelist Issue:');
      console.log('   Your IP address is not whitelisted in MongoDB Atlas');
      console.log('\n   To fix:');
      console.log('   1. Go to: https://cloud.mongodb.com/');
      console.log('   2. Click "Network Access" in left sidebar');
      console.log('   3. Click "Add IP Address"');
      console.log('   4. Click "Add Current IP Address"');
      console.log('   5. OR enter 0.0.0.0/0 for testing (allows any IP)');
      console.log('   6. Click "Confirm" and wait 1-2 minutes');
      console.log('\n   Then run this script again');
    } else if (error.message.includes('authentication')) {
      console.log('\n🔐 Authentication Issue:');
      console.log('   Username or password is incorrect');
      console.log('\n   To fix:');
      console.log('   1. Go to: https://cloud.mongodb.com/');
      console.log('   2. Click "Database Access" in left sidebar');
      console.log('   3. Verify your database user exists');
      console.log('   4. Reset password if needed');
      console.log('   5. Update MONGODB_URI in .env file');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('timeout')) {
      console.log('\n🌐 Network Issue:');
      console.log('   Cannot reach MongoDB servers');
      console.log('\n   To fix:');
      console.log('   1. Check your internet connection');
      console.log('   2. Verify the cluster URL is correct');
      console.log('   3. Check if firewall is blocking MongoDB (port 27017)');
      console.log('   4. Try different network if on corporate WiFi');
    } else {
      console.log('\n❓ Unknown Issue:');
      console.log('   Check your MONGODB_URI format');
      console.log('\n   Should look like:');
      console.log('   mongodb+srv://username:password@cluster.mongodb.net/gudstuff');
      console.log('\n   Common mistakes:');
      console.log('   - Special characters in password not URL encoded');
      console.log('   - Wrong cluster name');
      console.log('   - Missing database name at the end');
    }

    console.log('\n📖 More help:');
    console.log('   - MongoDB Atlas Docs: https://docs.atlas.mongodb.com/');
    console.log('   - Connection String Format: https://docs.mongodb.com/manual/reference/connection-string/');
    
    process.exit(1);
  }
}

testConnection();
