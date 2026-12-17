'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

// Ensure relative paths (dist/, .env) resolve from PassengerAppRoot even if Passenger boots in $HOME
process.chdir(__dirname);

if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

const serverEntryPath = path.join(__dirname, 'dist-server', 'server.mjs');
if (!fs.existsSync(serverEntryPath)) {
  console.error(
    `[Ngwatano] Missing compiled server at ${serverEntryPath}. Run "npm run build" inside ${__dirname} before starting Phusion Passenger.`
  );
  process.exitCode = 1;
} else {
  import(pathToFileURL(serverEntryPath).href).catch((err) => {
    console.error('[Ngwatano] Failed to start compiled server:', err);
    process.exitCode = 1;
  });
}
