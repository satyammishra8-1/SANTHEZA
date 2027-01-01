import {Router, type Request, type Response} from 'express';
import {getDatabaseStatus} from '../config/db.js';
import {env} from '../config/env.js';

export const healthRouter = Router();

healthRouter.get('/', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'santheza-backend',
    environment: env.nodeEnv,
    database: getDatabaseStatus(),
    timestamp: new Date().toISOString(),
  });
});
