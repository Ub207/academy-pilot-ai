const { spawn, spawnSync } = require('node:child_process');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const port = process.env.E2E_PORT || '3110';
const base = `http://127.0.0.1:${port}`;
const nextBin = require.resolve('next/dist/bin/next');

async function waitForServer(url, timeoutMs = 90_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url, { redirect: 'manual' });
      if (response.status < 500) return;
    } catch {
      // Server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Next.js did not become ready at ${url} within ${timeoutMs}ms`);
}

const server = spawn(process.execPath, [nextBin, 'dev', '--port', port], {
  cwd: root,
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOutput = '';
server.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
server.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });

function stopServer() {
  if (server.killed) return;
  try {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  } catch {
    // Best effort.
  }
}

(async () => {
  try {
    await waitForServer(`${base}/`);
    const result = spawnSync(process.execPath, [path.join(__dirname, 'demo-flow.cjs')], {
      cwd: root,
      env: { ...process.env, E2E_BASE_URL: base },
      stdio: 'inherit',
    });
    process.exitCode = result.status ?? 1;
  } catch (error) {
    console.error(error.message);
    console.error(serverOutput.slice(-4000));
    process.exitCode = 1;
  } finally {
    stopServer();
  }
})();
