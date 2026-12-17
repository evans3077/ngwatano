import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createApiApp } from './server/app.ts';
import { closePool } from './server/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const APP_ROOT =
  path.basename(__dirname) === 'dist-server'
    ? path.resolve(__dirname, '..')
    : __dirname;

dotenv.config({ path: path.resolve(APP_ROOT, '.env') });

const DIST_DIR = path.resolve(APP_ROOT, 'dist');
const INDEX_HTML = path.resolve(DIST_DIR, 'index.html');

const RAW_PORT = (process.env.PORT ?? '').trim();
const IS_SOCKET_PORT = RAW_PORT.length > 0 && !/^\d+$/.test(RAW_PORT);
const PORT: number | string = IS_SOCKET_PORT
  ? RAW_PORT
  : Number.parseInt(RAW_PORT || '3000', 10) || 3000;
const HOST = '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = createApiApp();

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(DIST_DIR)) {
    app.use(
      express.static(DIST_DIR, {
        index: false,
        maxAge: '1h',
        setHeaders(res, filePath) {
          const normalized = filePath.split(path.sep).join('/');
          if (
            normalized.includes('/assets/') &&
            !normalized.includes('/assets/aistudio/') &&
            !normalized.includes('/assets/stewards/')
          ) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (
            normalized.includes('/assets/aistudio/') ||
            normalized.includes('/assets/stewards/') ||
            normalized.includes('/images/')
          ) {
            res.setHeader(
              'Cache-Control',
              'public, max-age=2592000, stale-while-revalidate=86400'
            );
          } else if (normalized.endsWith('/index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );

    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api')) {
        next();
        return;
      }
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(INDEX_HTML);
    });
  } else {
    app.get('/', (_req, res) => {
      res
        .status(503)
        .send('Frontend build not found. Run "npm run build" before starting in production.');
    });
  }

  const server =
    typeof PORT === 'string'
      ? app.listen(PORT, () => {
          console.log(`Ngwatano server listening on socket ${PORT}`);
        })
      : app.listen(PORT, HOST, () => {
          console.log(`Ngwatano server listening on http://${HOST}:${PORT}`);
        });

  const shutdown = () => {
    server.close(() => {
      void closePool().finally(() => process.exit(0));
    });
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

void startServer();
