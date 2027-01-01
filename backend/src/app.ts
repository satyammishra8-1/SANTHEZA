import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, {type NextFunction, type Request, type Response} from 'express';
import helmet from 'helmet';
import {env} from './config/env.js';
import {healthRouter} from './routes/health.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );
  app.use(express.json({limit: '2mb'}));
  app.use(express.urlencoded({extended: true}));
  app.use(cookieParser());

  app.use('/api/health', healthRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({error: 'Route not found'});
  });

  app.use(
    (err: Error, _req: Request, res: Response, _next: NextFunction) => {
      console.error('[api] Unhandled error:', err);
      res.status(500).json({
        error: env.isProduction ? 'Internal server error' : err.message,
      });
    }
  );

  return app;
}
