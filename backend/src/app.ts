import express from 'express';
import cors from 'cors';

import { env } from './config/env.js';

import authRoutes from './routes/auth.routes.js';
import companyRoutes from './routes/company.routes.js';
import skillRoutes from './routes/skill.routes.js';
import requestRoutes from './routes/request.routes.js';
import matchRoutes from './routes/match.routes.js';

import {
  errorHandler,
  notFoundHandler,
} from './middleware/error.middleware.js';

const app = express();

app.disable('x-powered-by');

app.use(
  cors({
    origin: env.CORS_ORIGIN,
  }),
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'CuBid API is running',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/matches', matchRoutes);

// Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;