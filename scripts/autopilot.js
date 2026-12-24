import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let stopping = false;
let child = null;

function launchServer() {
  if (stopping) return;
  child = spawn('node', ['server/index.js'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env, PORT: process.env.PORT || '4173' },
  });

  child.on('exit', (code) => {
    if (stopping) process.exit(code ?? 0);
    console.warn(`Server exited with code ${code}; Autopilot restarting in 1.5s...`);
    setTimeout(launchServer, 1500);
  });
}

function shutdown() {
  stopping = true;
  if (child && !child.killed) child.kill();
  setTimeout(() => process.exit(0), 500);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

launchServer();
