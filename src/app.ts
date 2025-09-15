import express, { type Application, type Request, type Response } from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error-handler.js';

const app: Application = express();

app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// 404 fallback and centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
