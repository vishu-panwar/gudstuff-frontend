import mongoose from 'mongoose';
import Product from '../src/models/Product.js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const products = [
  { 
    name: 'Classic Jaggery Cubes', 
    hindi: 'देसी गुड़ के टुकड़े', 
    price: 249, 
    size: '500g', 
    tone: 'gold', 
    inStock: true, 
    category: 'Everyday Gud',
    featured: true,
    isPublished: true,
    sortOrder: 1,
    image: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400&h=400&fit=crop'
  },
  { 
    name: 'Jaggery Powder', 
    hindi: 'बारीक गुड़ शक्कर', 
    price: 229, 
    size: '500g', 
    tone: 'green', 
    inStock: true, 
    category: 'Everyday Gud',
    featured: true,
    isPublished: true,
    sortOrder: 2,
    image: 'https://images.unsplash.com/photo-1593672755342-741a7f868732?w=400&h=400&fit=crop'
  },
  { 
    name: 'Soft Kolhapuri Gud', 
    hindi: 'नरम कोल्हापुरी गुड़', 
    price: 279, 
    size: '500g', 
    tone: 'orange', 
    inStock: true, 
    category: 'Everyday Gud',
    featured: true,
    isPublished: true,
    sortOrder: 3,
    image: 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?w=400&h=400&fit=crop'
  },
  { 
    name: 'Organic Cane Blocks', 
    hindi: 'जैविक गन्ना गुड़', 
    price: 319, 
    size: '750g', 
    tone: 'rose', 
    inStock: true, 
    category: 'Everyday Gud',
    featured: true,
    isPublished: true,
    sortOrder: 4,
    image: 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400&h=400&fit=crop'
  },
  { 
    name: 'Ginger Jaggery Bites', 
    hindi: 'सोंठ गुड़ बाइट्स', 
    price: 199, 
    size: '250g', 
    tone: 'orange', 
    inStock: true, 
    category: 'Functional Bites',
    featured: false,
    isPublished: true,
    sortOrder: 5,
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400&h=400&fit=crop'
  },
  { 
    name: 'Turmeric Pepper Gud', 
    hindi: 'हल्दी काली मिर्च गुड़', 
    price: 219, 
    size: '250g', 
    tone: 'gold', 
    inStock: true, 
    category: 'Functional Bites',
    featured: false,
    isPublished: true,
    sortOrder: 6,
    image: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop'
  },
  { 
    name: 'Ajwain Digestive Bites', 
    hindi: 'अजवाइन पाचक बाइट्स', 
    price: 189, 
    size: '200g', 
    tone: 'green', 
    inStock: true, 
    category: 'Functional Bites',
    featured: false,
    isPublished: true,
    sortOrder: 7,
    image: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=400&h=400&fit=crop'
  },
  { 
    name: 'Sesame Gud Chikki', 
    hindi: 'तिल गुड़ चिक्की', 
    price: 179, 
    size: '200g', 
    tone: 'rose', 
    inStock: true, 
    category: 'Wholesome Treats',
    featured: false,
    isPublished: true,
    sortOrder: 8,
    image: 'https://images.unsplash.com/photo-1619453757727-a3f7906c4c94?w=400&h=400&fit=crop'
  },
  { 
    name: 'Peanut Gud Chikki', 
    hindi: 'मूंगफली गुड़ पट्टी', 
    price: 169, 
    size: '200g', 
    tone: 'gold', 
    inStock: true, 
    category: 'Wholesome Treats',
    featured: false,
    isPublished: true,
    sortOrder: 9,
    image: 'https://images.unsplash.com/photo-1608797178974-15b35a64ede9?w=400&h=400&fit=crop'
  },
  { 
    name: 'Coconut Jaggery Laddoo', 
    hindi: 'नारियल गुड़ लड्डू', 
    price: 299, 
    size: '240g', 
    tone: 'green', 
    inStock: true, 
    category: 'Wholesome Treats',
    featured: false,
    isPublished: true,
    sortOrder: 10,
    image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=400&h=400&fit=crop'
  },
  { 
    name: 'Morning Gud Gift Box', 
    hindi: 'सुप्रभात उपहार पेटी', 
    price: 799, 
    size: '4 products', 
    tone: 'orange', 
    inStock: false, 
    category: 'Gift Boxes',
    featured: false,
    isPublished: true,
    sortOrder: 11,
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&h=400&fit=crop'
  },
  { 
    name: 'Parampara Celebration Box', 
    hindi: 'परंपरा उत्सव पेटी', 
    price: 1199, 
    size: '7 products', 
    tone: 'rose', 
    inStock: false, 
    category: 'Gift Boxes',
    featured: false,
    isPublished: true,
    sortOrder: 12,
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=400&h=400&fit=crop'
  },
];

async function seedProducts() {
  try {
    // Connect to MongoDB
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing products
    console.log('🗑️  Clearing existing products...');
    await Product.deleteMany({});
    console.log('✅ Existing products cleared');

    // Insert new products
    console.log('📦 Seeding products...');
    const insertedProducts = await Product.insertMany(products);
    console.log(`✅ ${insertedProducts.length} products seeded successfully!`);

    // Display seeded products
    console.log('\n📋 Seeded Products:');
    insertedProducts.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} (${product.hindi}) - ₹${product.price} - ${product.inStock ? '✅ In Stock' : '❌ Out of Stock'}`);
    });

    console.log('\n🎉 Database seeding completed successfully!');
  } catch (error) {
    console.error('❌ Error seeding products:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Disconnected from MongoDB');
  }
}

seedProducts();
