import http from 'node:http';
import {createApp} from './app.js';
import {ensureSystemBootstrap} from './config/bootstrap.js';
import {connectDatabase, disconnectDatabase} from './config/db.js';
import {env} from './config/env.js';
import {initSocketIO} from './realtime/socket.js';

async function startServer() {
  const connected = await connectDatabase();
  if (connected) {
    await ensureSystemBootstrap();
  }

  const app = createApp();
  const httpServer = http.createServer(app);
  initSocketIO(httpServer);

  httpServer.listen(env.port, () => {
    console.log(
      `[server] Santheza backend listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  const shutdown = async (signal: string) => {
    console.log(`[server] Received ${signal}, shutting down gracefully...`);
    httpServer.close(async () => {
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
