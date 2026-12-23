import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const server = spawn('node', ['server/index.js'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: { ...process.env, PORT: process.env.PORT || '4173' },
});

const client = spawn(npmCmd, ['run', 'dev:client'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: isWin,
});

function shutdown() {
  if (!server.killed) server.kill();
  if (!client.killed) client.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.on('exit', (code) => {
  if (code && code !== 0) shutdown();
});
client.on('exit', (code) => {
  if (code && code !== 0) shutdown();
});
