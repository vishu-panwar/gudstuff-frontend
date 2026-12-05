import mongoose from "mongoose";

// SECURITY: Configure mongoose for security and performance
mongoose.set('strictQuery', true); // Prevent query injection
mongoose.set('sanitizeFilter', true); // Sanitize filter objects

const connectDB = async () => {
  try {
    const connection = await mongoose.connect(process.env.MONGODB_URI, {
      // Connection options for production
      maxPoolSize: 10,
      minPoolSize: 2,
      socketTimeoutMS: 45000,
      serverSelectionTimeoutMS: 10000,
      family: 4, // Use IPv4, skip trying IPv6
    });

    console.log(`MongoDB Connected: ${connection.connection.host}`);
    
    // SECURITY: Monitor connection events
    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err.message);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected. Attempting to reconnect...');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected successfully');
    });
    
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
    throw error; // Let the caller handle the error
  }
};

export default connectDB;