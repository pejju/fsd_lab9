import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { fileURLToPath } from 'url';
import usersRouter from './routes/users.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN ? process.env.CLIENT_ORIGIN.split(',') : '*'
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// users routes
app.use('/api/users', usersRouter);

// base route
app.get('/', (req, res) => {
  res.send('Movie Ticket Booking System - User Registration API is running');
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
