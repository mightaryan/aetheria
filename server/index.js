import { createApp } from './app.js';
import { warmCache } from './lib/aggregator.js';

const PORT = Number(process.env.PORT) || 4173;
const app = createApp({ serveStatic: true });

const server = app.listen(PORT, () => {
  console.log(`Aether AI Pulse server (PID ${process.pid}) listening on http://localhost:${PORT}`);
  void warmCache();
});

server.keepAliveTimeout = 65_000;
server.headersTimeout = 66_000;

function shutdownGracefully(signal) {
  console.log(`Received ${signal}, shutting down cleanly...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 8000).unref();
}

process.on('SIGINT', () => shutdownGracefully('SIGINT'));
process.on('SIGTERM', () => shutdownGracefully('SIGTERM'));
