import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Import User model
import User from '../src/models/User.js';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

const createAdmin = async () => {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    console.log('📝 Create Admin User\n');

    const name = await question('Admin Name: ');
    const email = await question('Admin Email: ');
    const password = await question('Admin Password (min 6 chars): ');

    if (!name || !email || !password) {
      console.log('❌ All fields are required!');
      process.exit(1);
    }

    if (password.length < 6) {
      console.log('❌ Password must be at least 6 characters!');
      process.exit(1);
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      console.log('\n⚠️  User with this email already exists.');
      const update = await question('Update to admin role? (yes/no): ');
      
      if (update.toLowerCase() === 'yes' || update.toLowerCase() === 'y') {
        existingUser.role = 'admin';
        existingUser.isActive = true;
        existingUser.isEmailVerified = true;
        await existingUser.save();
        
        console.log('\n✅ User updated to admin successfully!');
        console.log('📧 Email:', existingUser.email);
        console.log('👤 Name:', existingUser.name);
        console.log('🔑 Role:', existingUser.role);
      } else {
        console.log('\n❌ Operation cancelled.');
      }
    } else {
      // Create new admin user
      const admin = await User.create({
        name,
        email,
        password,
        role: 'admin',
        isActive: true,
        isEmailVerified: true, // Auto-verify admin
      });

      console.log('\n✅ Admin user created successfully!');
      console.log('📧 Email:', admin.email);
      console.log('👤 Name:', admin.name);
      console.log('🔑 Role:', admin.role);
      console.log('\n🎉 You can now login as admin!');
    }

    rl.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error creating admin:', error.message);
    rl.close();
    process.exit(1);
  }
};

createAdmin();
