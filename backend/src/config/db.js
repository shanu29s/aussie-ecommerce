import mongoose from 'mongoose';
import './env.js';

const maskMongoUri = (uri) => uri.replace(/\/\/([^@/]+)@/, '//***@');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add MONGODB_URI=... to backend/.env');
  }

  console.log(`[mongodb] Connecting to: ${maskMongoUri(uri)}`);

  const conn = await mongoose.connect(uri);

  console.log('MongoDB Connected');
  console.log(`[mongodb] Host: ${conn.connection.host} | Database: ${conn.connection.name}`);
};

export default connectDB;
