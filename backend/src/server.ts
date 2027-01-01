import {createApp} from './app.js';
import {connectDatabase, disconnectDatabase} from './config/db.js';
import {env} from './config/env.js';

async function startServer() {
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(
      `[server] Santheza backend listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

startServer().catch((err) => {
  console.error('[server] Failed to start:', err);
  process.exit(1);
});
