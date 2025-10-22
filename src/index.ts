import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import stringsRouter from './routes/strings.routes';
import { errorHandler } from './middleware/error-handler';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use((req: Request, _res: Response, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.use('/strings', stringsRouter);

app.get('/', (_req: Request, res: Response) => {
  res.json({
    message: 'String Analyzer API - Stage 1',
    version: '1.0.0',
    endpoints: {
      create: 'POST /strings',
      getOne: 'GET /strings/:string_value',
      getAll: 'GET /strings',
      filterNL: 'GET /strings/filter-by-natural-language?query=...',
      delete: 'DELETE /strings/:string_value',
    },
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    error: 'Endpoint not found',
    available_endpoints: [
      'POST /strings',
      'GET /strings/:string_value',
      'GET /strings',
      'GET /strings/filter-by-natural-language',
      'DELETE /strings/:string_value',
    ],
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(`String Analyzer API running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Root URL: http://localhost:${PORT}/`);
  console.log('='.repeat(60));
});

export default app;
