import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, {type NextFunction, type Request, type Response} from 'express';
import helmet from 'helmet';
import {env} from './config/env.js';
import {UPLOADS_DIR} from './config/upload.js';
import {apiLimiter} from './middleware/rateLimit.js';
import {authRouter} from './routes/auth.js';
import {healthRouter} from './routes/health.js';
import {listingsRouter} from './routes/listings.js';
import {messagesRouter} from './routes/messages.js';
import {moderationRouter} from './routes/moderation.js';
import {notificationsRouter} from './routes/notifications.js';
import {offersRouter} from './routes/offers.js';
import {requestsRouter} from './routes/requests.js';
import {wishlistRouter} from './routes/wishlist.js';
import {AppError} from './utils/errors.js';

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: {policy: 'cross-origin'},
    })
  );
  app.use(
    cors({
      origin: env.frontendUrl,
      credentials: true,
    })
  );
  app.use(express.json({limit: '2mb'}));
  app.use(express.urlencoded({extended: true}));
  app.use(cookieParser());

  // Serve locally uploaded images in development
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.use('/api', apiLimiter);
  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api', listingsRouter);
  app.use('/api/wishlist', wishlistRouter);
  app.use('/api/requests', requestsRouter);
  app.use('/api/messages', messagesRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api', offersRouter);
  app.use('/api', moderationRouter);

  app.use((_req: Request, res: Response) => {
    res.status(404).json({error: 'Route not found'});
  });

  app.use(
    (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (err instanceof AppError) {
        res.status(err.statusCode).json({error: err.message, code: err.code});
        return;
      }
      if (err && typeof err === 'object' && 'code' in err && (err as {code?: string}).code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({error: 'Image file size must be under 2 MB.'});
        return;
      }
      console.error('[api] Unhandled error:', err);
      res.status(500).json({
        error: env.isProduction
          ? 'Internal server error'
          : err instanceof Error
            ? err.message
            : 'Internal server error',
      });
    }
  );

  return app;
}
