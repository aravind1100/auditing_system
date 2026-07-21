import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import logRoutes from './routes/logRoutes.js';

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(cors());
// Express JSON middleware with increased payload limit for bulk upload (e.g. 10,000 records)
app.use(express.json({ limit: '50mb' }));

// API Routes
app.use('/api/logs', logRoutes);

// Basic Route
app.get('/api/home', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'API is running' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
