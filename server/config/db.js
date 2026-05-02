import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();
console.log('📦 MongoDB url', process.env.MONGO_URI);
const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI ) {
      throw new Error('MONGO_URI is not defined in environment variables');
    }
    console.log('🔌 Attempting to connect to MongoDB...');
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB successfully');
    return conn;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB; 