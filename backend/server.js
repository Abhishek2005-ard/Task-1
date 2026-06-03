import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import postRoutes from './routes/post.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Establish MongoDB connection (Decoupled Config)
connectDB();

// 2. Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Support base64 image uploads

// 3. Mount Routers (MVC Route Mapping)
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);

app.get('/', (req, res) => {
  res.send('Pulse Social MVC API Server is running...');
});

// 4. Listen on Background Port
app.listen(PORT, () => {
  console.log(`Server is running in background on port ${PORT}`);
});
