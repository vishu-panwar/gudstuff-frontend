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

const createAdmin = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const adminData = {
      name: 'Admin User',
      email: 'admin@gudstuff.com',
      password: 'admin123',
      role: 'admin',
      isActive: true,
      isEmailVerified: true,
    };

    // Check if admin exists
    const existingAdmin = await User.findOne({ email: adminData.email });
    
    if (existingAdmin) {
      console.log('⚠️  Admin already exists. Updating role...');
      existingAdmin.role = 'admin';
      existingAdmin.isActive = true;
      existingAdmin.isEmailVerified = true;
      await existingAdmin.save();
      console.log('✅ Admin role updated!');
    } else {
      const admin = await User.create(adminData);
      console.log('✅ Admin created successfully!');
      console.log('📧 Email:', admin.email);
      console.log('🔑 Password: admin123');
    }

    console.log('\n🎉 You can now login as admin at http://localhost:8443');
    console.log('📧 Email: admin@gudstuff.com');
    console.log('🔑 Password: admin123\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
};

createAdmin();
