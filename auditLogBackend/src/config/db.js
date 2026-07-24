import mongoose from 'mongoose';
import dns from 'dns';

const connectDB = async () => {
  try {
    // Override Node's default DNS server to resolve MongoDB Atlas SRV records if local DNS fails
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/audit_logs');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
