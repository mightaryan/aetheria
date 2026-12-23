import cluster from 'node:cluster';
import os from 'node:os';

const workersCount = Math.min(Number(process.env.WORKERS) || os.availableParallelism(), 8);

if (cluster.isPrimary) {
  console.log(`Aether AI Pulse primary ${process.pid} spawning ${workersCount} workers...`);
  for (let i = 0; i < workersCount; i += 1) {
    cluster.fork();
  }
  cluster.on('exit', (worker, code) => {
    console.warn(`Worker ${worker.process.pid} exited (code ${code}), restarting...`);
    cluster.fork();
  });
} else {
  await import('./index.js');
}
