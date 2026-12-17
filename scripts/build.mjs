import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function runNodeScript(binRelativePath, args, env) {
  const binPath = path.resolve(ROOT_DIR, binRelativePath);
  if (!fs.existsSync(binPath)) {
    console.error(`Missing build tool at ${binPath}. Run "npm install" first.`);
    process.exit(1);
  }
  const result = spawnSync(process.execPath, [binPath, ...args], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    env,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

const buildEnv = {
  ...process.env,
  NODE_ENV: 'production',
};

console.log('1/3 Typechecking workspace...');
runNodeScript('node_modules/typescript/bin/tsc', ['-b'], buildEnv);

console.log('2/3 Building production frontend into dist/...');
runNodeScript('node_modules/vite/bin/vite.js', ['build'], buildEnv);

console.log('3/3 Bundling production Node server into dist-server/server.mjs...');
fs.mkdirSync(path.resolve(ROOT_DIR, 'dist-server'), { recursive: true });
runNodeScript(
  'node_modules/esbuild/bin/esbuild',
  [
    'server.ts',
    '--bundle',
    '--platform=node',
    '--format=esm',
    '--packages=external',
    '--outfile=dist-server/server.mjs',
  ],
  buildEnv
);

console.log('Build complete: dist/ and dist-server/server.mjs are ready (Passenger startup: app.cjs).');
