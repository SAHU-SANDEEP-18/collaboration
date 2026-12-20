import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import mongoose from 'mongoose';
import { randomUUID } from 'crypto';
import { env } from './config/env';
import { logger } from './config/logger';
import { errorHandler } from './middlewares/errorHandler';
import * as Sentry from '@sentry/node';
export const app = express();

app.use(
  pinoHttp({
    logger,
    genReqId: (req, res) => {
      const id = String(req.headers['x-request-id'] ?? randomUUID());
      res.setHeader('X-Request-Id', id);
      return id;
    },
  })
);
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
Sentry.setupExpressErrorHandler(app);
app.use(errorHandler);
app.get('/health', (_req, res) => {
  const mongoUp = mongoose.connection.readyState === 1;
  res.status(mongoUp ? 200 : 503).json({
    status: mongoUp ? 'ok' : 'degraded',
    mongo: mongoUp ? 'up' : 'down',
  });
});

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);