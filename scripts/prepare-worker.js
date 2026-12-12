import { copyFileSync } from 'node:fs';

copyFileSync(
  new URL('../node_modules/qr-scanner/qr-scanner-worker.min.js', import.meta.url),
  new URL('../public/qr-scanner-worker.min.js', import.meta.url),
);
