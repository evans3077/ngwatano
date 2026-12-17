import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Inlines the compiled app stylesheet directly into dist/index.html during
 * production builds so mobile clients never incur a render-blocking CSS
 * network round-trip (~160 ms on Slow 4G) while keeping CLS at 0.000.
 * Compatible with CSP `style-src 'self' 'unsafe-inline'`.
 */
function inlineAppStylesheet(): Plugin {
  return {
    name: 'ngwatano-inline-app-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlChunk = bundle['index.html'];
      if (!htmlChunk || htmlChunk.type !== 'asset' || typeof htmlChunk.source !== 'string') {
        return;
      }

      let html = htmlChunk.source;
      const inlinedFiles: string[] = [];

      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (
          chunk.type === 'asset' &&
          fileName.endsWith('.css') &&
          typeof chunk.source === 'string'
        ) {
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const linkPattern = new RegExp(
            `<link\\s+[^>]*rel="stylesheet"[^>]*href="/${escaped}"[^>]*>`,
            'i'
          );
          if (linkPattern.test(html)) {
            html = html.replace(
              linkPattern,
              `<style data-ngwatano-css>${chunk.source}</style>`
            );
            inlinedFiles.push(fileName);
          }
        }
      }

      htmlChunk.source = html;
      for (const fileName of inlinedFiles) {
        delete bundle[fileName];
      }
    },
  };
}

export default defineConfig({
  base: '/',
  appType: 'spa',
  plugins: [react(), tailwindcss(), inlineAppStylesheet()],
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (id.includes('lucide-react')) return 'ui-icons';
          if (id.includes('react-router')) return 'router';
          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/scheduler/')
          ) {
            return 'react-core';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
