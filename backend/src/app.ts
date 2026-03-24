import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import authRoutes from './routes/authRoutes.js';
import workspaceRoutes from './routes/workspaceRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { rateLimit, requestId, secureHeaders } from './middleware/security.js';

export const app = express();

app.set('trust proxy', 1);
app.use(requestId);
app.use(secureHeaders);
app.use(rateLimit);
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'TaskFlow API running', requestId: res.getHeader('X-Request-Id') });
});

app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);

app.use(notFound);
app.use(errorHandler);
