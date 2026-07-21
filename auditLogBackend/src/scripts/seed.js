import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Log from '../models/Log.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load env vars
dotenv.config();

const seedDB = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Read logs.json file
    const jsonPath = path.join(__dirname, '../../logs.json');
    if (!fs.existsSync(jsonPath)) {
      console.error(`Error: logs.json file not found at ${jsonPath}. Run 'npm run generate-logs' first.`);
      process.exit(1);
    }

    console.log('Reading logs.json file...');
    const rawData = fs.readFileSync(jsonPath, 'utf-8');
    const logs = JSON.parse(rawData);

    // 3. Clear existing logs from database
    console.log('Clearing existing logs from MongoDB database...');
    await Log.deleteMany({});

    // 4. Insert logs in bulk using insertMany for optimal performance
    console.log(`Seeding ${logs.length} logs into MongoDB...`);
    const startTime = Date.now();
    await Log.insertMany(logs);
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`Successfully seeded ${logs.length} records into MongoDB in ${duration}s!`);
    
    // 5. Close connection
    await mongoose.connection.close();
    console.log('Database connection closed.');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
