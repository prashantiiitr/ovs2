import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import submissionRoutes from './routes/submissions.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

connectDB(process.env.MONGO_URI);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
// middlewares
app.use(helmet());
app.use(morgan('dev'));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// serve uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// rate limiter
const limiter = rateLimit({ windowMs: 1 * 60 * 1000, max: 120 });
app.use(limiter);

// routes
app.use('/api/auth', authRoutes);
app.use('/api/submissions', submissionRoutes);

app.get('/', (req, res) => res.send('OralVis Backend (ESM) running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
